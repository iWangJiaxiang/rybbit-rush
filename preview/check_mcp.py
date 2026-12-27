"""Check MCP and REST with one disposable goals:read key on the preview writer site."""
import json
from tempfile import TemporaryDirectory
import subprocess
from math import isclose
from time import sleep
from urllib.error import HTTPError
from urllib.request import HTTPRedirectHandler, ProxyHandler, Request, build_opener

from seed import ORIGIN, Preview, check_target

PERMISSIONS = {"goals": ["read"]}
PROTOCOL = "2025-06-18"


class NoRedirect(HTTPRedirectHandler):
    def redirect_request(self, *args):
        return None


def request_json(client, path, body=None, headers=None):
    request = Request(
        f"{ORIGIN}/api/{path}",
        data=json.dumps(body).encode() if body is not None else None,
        headers={"Origin": ORIGIN, "Content-Type": "application/json", **(headers or {})},
    )
    with client.open(request, timeout=20) as response:
        if path == "mcp" and "no-store" not in response.headers.get("Cache-Control", ""):
            raise RuntimeError("Missing no-store header on MCP response")
        payload = response.read()
        return json.loads(payload) if payload else None


def writer_site(viewer):
    organizations = viewer.request("organizations")
    if len(organizations) != 1 or organizations[0]["slug"] != "demo-studio":
        raise RuntimeError("Expected the isolated demo organization")
    studio = organizations[0]
    if studio["role"] != "viewer" or len(studio["sites"]) != 1:
        raise RuntimeError("Run seed.py first to restrict the viewer to one site")
    site = studio["sites"][0]
    if site["domain"] != "writer.example.test" or site["public"] is not False:
        raise RuntimeError("Expected a private preview writer site")
    return int(site["id"])


def compare_goals(site_id, key):
    # This second client never receives a cookie. Only the bearer key authorizes it.
    client = build_opener(ProxyHandler({}), NoRedirect())
    headers = {"Authorization": f"Bearer {key}", "Accept": "application/json, text/event-stream"}

    def rpc(method, number, params):
        message = {"jsonrpc": "2.0", "method": method, "params": params}
        if number is not None:
            message["id"] = number
        response = request_json(client, "mcp", message, headers)
        if number is None:
            if response is not None:
                raise RuntimeError("Unexpected notification response")
            return
        if response.get("id") != number or "error" in response or response.get("jsonrpc") != "2.0":
            raise RuntimeError(f"Unexpected MCP response to {method}")
        return response["result"]

    info = rpc("initialize", 1, {
        "protocolVersion": PROTOCOL,
        "capabilities": {},
        "clientInfo": {"name": "enhanced-preview", "version": "1.0"},
    })
    if info["serverInfo"]["name"] != "rybbit" or info["protocolVersion"] != PROTOCOL:
        raise RuntimeError("Unexpected MCP server or protocol")
    headers["MCP-Protocol-Version"] = PROTOCOL
    rpc("notifications/initialized", None, {})
    tools = rpc("tools/list", 2, {})["tools"]
    if sorted(tool["name"] for tool in tools) != ["get_goals", "list_sites"]:
        raise RuntimeError("Unexpected tools for goals:read")
    if not all(tool["annotations"]["readOnlyHint"] is True for tool in tools):
        raise RuntimeError("Only read-only tools expected")

    response = rpc("tools/call", 3, {"name": "get_goals", "arguments": {"site_id": site_id}})
    if response.get("isError"):
        raise RuntimeError("MCP get_goals failed")
    rest = request_json(client, f"sites/{site_id}/goals?page=1&page_size=25",
                        headers={"Authorization": f"Bearer {key}"})
    if response["structuredContent"] != rest or json.loads(response["content"][0]["text"]) != rest:
        raise RuntimeError("MCP and REST goals differ")
    if not isinstance(rest["data"], list) or len(rest["data"]) != min(rest["meta"]["total"], 25):
        raise RuntimeError("Unexpected goal pagination")
    for goal in rest["data"]:
        sessions = int(goal["total_sessions"])
        conversions = int(goal["total_conversions"])
        expected_rate = conversions / sessions if sessions else 0
        if not 0 <= conversions <= sessions or not isclose(goal["conversion_rate"], expected_rate):
            raise RuntimeError("Unexpected goal conversion metrics")
    return bool(rest["data"])


def revoke(viewer, key_id):
    for attempt in range(4):
        try:
            result = viewer.request("auth/api-key/delete", {"keyId": key_id})
            if result["success"] is not True:
                raise RuntimeError("Temporary key revocation was not acknowledged")
            print("Temporary key revoked")
            return
        except (OSError, RuntimeError, subprocess.CalledProcessError, ValueError):
            if attempt == 3:
                raise RuntimeError("Temporary key revocation unconfirmed") from None
            sleep(3)


def main():
    check_target()
    if ORIGIN != "http://localhost:17421":
        raise RuntimeError("Unexpected preview origin")
    with TemporaryDirectory() as directory:
        check_viewer(Preview(directory, "member"))


def check_viewer(viewer):
    viewer.login()
    try:
        site_id = writer_site(viewer)
        created = viewer.request("user/api-keys", {
            "name": "enhanced-preview-mcp",
            "expiresIn": 86400,  # Minimum documented lifetime. Revoke immediately below.
            "permissions": PERMISSIONS,
        })
        try:
            if created.get("permissions") != PERMISSIONS or not created.get("expiresAt"):
                raise RuntimeError("Expected an expiring goals:read key")
            has_goals = compare_goals(site_id, created["key"])
        finally:
            revoke(viewer, created["id"])
    finally:
        viewer.request("auth/sign-out", {})
    print("PASS: viewer, goals:read, MCP initialize/list/get_goals and REST agree,",
          "nonempty goals" if has_goals else "empty goals", "and signed out")


if __name__ == "__main__":
    try:
        main()
    except HTTPError as error:
        raise SystemExit(f"Preview check failed: HTTP {error.code}") from None
    except RuntimeError as error:
        raise SystemExit(str(error)) from None
    except Exception as error:
        raise SystemExit(f"Preview check failed: {type(error).__name__}") from None
