"""Populate only the named, loopback-only Enhanced preview. No external Python packages."""
import json
import subprocess
from datetime import datetime, timezone
from pathlib import Path
from tempfile import TemporaryDirectory
from time import sleep

from events import FLAG_KEY, SITES, TAG, generate_events

ROOT = Path(__file__).resolve().parents[1]
COMPOSE = ROOT / "preview" / "compose"
ORIGIN = "http://localhost:17421"
ADMIN_EMAIL = "owner@enhanced.example.test"
MEMBER_EMAIL = "reader@enhanced.example.test"


def compose(*arguments, data=None):
    return subprocess.run(
        [COMPOSE, *arguments], input=data, capture_output=True, text=True, check=True
    ).stdout.strip()


def check_target():
    binding = compose("port", "caddy", "80")
    if binding != "127.0.0.1:17421":
        raise RuntimeError("Start the isolated localhost preview first")
    database = compose("exec", "-T", "postgres", "psql", "-U", "preview", "-d", "rybbit_preview",
                       "-Atc", "SELECT current_database()")
    if database != "rybbit_preview":
        raise RuntimeError("Unexpected preview database")


def credential(name):
    for line in (ROOT / ".env.preview").read_text().splitlines():
        if line.startswith(name + "=") and len(line.split("=", 1)[1]) >= 32:
            return line.split("=", 1)[1]
    raise RuntimeError(f"Missing generated preview value for {name}")


class Preview:
    def __init__(self, directory, role):
        self.cookies = str(Path(directory) / role)
        Path(self.cookies).touch(mode=0o600)
        self.role = role

    def request(self, path, body=None, *, method=None, expected=(200, 201)):
        command = [
            "curl", "-q", "--noproxy", "*", "--silent", "--show-error", "--max-time", "40",
            "--cookie", self.cookies, "--cookie-jar", self.cookies,
            "-H", f"Origin: {ORIGIN}", "-H", "Content-Type: application/json",
            "--write-out", "\n%{http_code}", ORIGIN + "/api/" + path,
        ]
        if body is not None:
            command += ["--data-binary", "@-"]
        if method:
            command += ["--request", method]
        response = subprocess.run(command, input=json.dumps(body), text=True, capture_output=True, check=True)
        payload, status = response.stdout.rsplit("\n", 1)
        if int(status) not in expected:
            raise RuntimeError(f"{self.role}: {path.split('?')[0]} returned HTTP {status}, expected {expected}")
        if int(status) >= 400:
            return int(status)
        return json.loads(payload) if payload else None

    def login(self):
        email = ADMIN_EMAIL if self.role == "admin" else MEMBER_EMAIL
        form = {"email": email, "password": credential(f"PREVIEW_{self.role.upper()}_PASSWORD")}
        if self.request("auth/sign-in/email", form, expected=(200, 429)) == 429:
            print("Preview sign-in rate limit reached. Waiting one minute before retrying once.")
            sleep(60)
            self.request("auth/sign-in/email", form)
        session = self.request("auth/get-session")
        if not session or session["user"]["email"] != email:
            raise RuntimeError("Check localhost cookie support")


def setup_accounts(admin):
    count = compose("exec", "-T", "postgres", "psql", "-U", "preview", "-d", "rybbit_preview",
                    "-Atc", 'SELECT count(*) FROM "user"')
    if count == "0":
        admin.request("auth/sign-up/email", {
            "email": ADMIN_EMAIL, "name": "预览管理员", "password": credential("PREVIEW_ADMIN_PASSWORD")
        })
    admin.login()
    organizations = admin.request("organizations")
    if not organizations:
        admin.request("auth/organization/create", {"name": "模拟 · 六站工作室", "slug": "demo-studio"})
        organizations = admin.request("organizations")
    studio = next(item for item in organizations if item["slug"] == "demo-studio")
    if not any(member["user"]["email"] == MEMBER_EMAIL for member in studio["members"]):
        admin.request(f"organizations/{studio['id']}/users", {
            "name": "模拟只读成员", "email": MEMBER_EMAIL, "role": "viewer",
            "password": credential("PREVIEW_MEMBER_PASSWORD"),
        })
    return studio["id"]


def setup_sites(admin, organization):
    path = f"organizations/{organization}/sites"
    existing = {site["domain"]: site for site in admin.request(path)["sites"]}
    sites = []
    for fixture in SITES:
        domain = fixture.hostname
        site = existing.get(domain)
        if not site:
            site = admin.request(path, {
                "name": f"[模拟] {fixture.title}", "domain": domain, "public": False,
                "sessionReplay": fixture.action == "writing", "trackIp": False,
                "trackUrlParams": True, "tags": ["preview-synthetic"],
            })
        sites.append(site)
    return sites


def setup_team(admin, organization, writer_id):
    path = f"organizations/{organization}"
    studio = next(item for item in admin.request("organizations") if item["id"] == organization)
    reader = next(member for member in studio["members"] if member["user"]["email"] == MEMBER_EMAIL)
    teams = admin.request(path + "/teams")["teams"]
    if not any(team["name"] == "模拟 · 写作工具观察组" for team in teams):
        admin.request(f"{path}/members/{reader['id']}/sites", {
            "hasRestrictedSiteAccess": True, "siteIds": []
        }, method="PUT")
        admin.request(path + "/teams", {
            "name": "模拟 · 写作工具观察组", "memberUserIds": [reader["userId"]],
            "siteIds": [writer_id], "siteRole": "viewer"
        })


def setup_reports(admin, site_id):
    site_path = f"sites/{site_id}"
    funnel = {
        "name": "[模拟] 首页到会员购买",
        "steps": [
            {"type": "page", "value": "/"},
            {"type": "page", "value": "/pricing"},
            {"type": "event", "value": "purchase"},
        ],
    }
    exposure_steps = [
        {"type": "event", "value": "feature_flag_exposure", "name": "实验曝光"},
        {"type": "event", "value": "purchase", "name": "购买"},
    ]
    saved_names = {item["name"] for item in admin.request(site_path + "/funnels")["data"]}
    for definition in [
        funnel,
        {"name": "[模拟] 实验曝光到购买", "steps": exposure_steps},
        {
            "name": "[模拟] 跨会话购买",
            "steps": exposure_steps,
            "configuration": {"scope": "identified_user", "conversionWindowMinutes": 30 * 24 * 60},
        },
    ]:
        if definition["name"] not in saved_names:
            admin.request(site_path + "/funnels", definition)

    goals = admin.request(site_path + "/goals")["data"]
    goal = next((goal for goal in goals if goal["name"] == "[模拟] 购买会员"), None)
    if not goal:
        goal = admin.request(site_path + "/goals", {
            "name": "[模拟] 购买会员", "goalType": "event", "config": {"eventName": "purchase"}
        })

    flags = admin.request(site_path + "/feature-flags")["data"]
    flag = next((flag for flag in flags if flag["key"] == FLAG_KEY), None)
    if not flag:
        flag = admin.request(site_path + "/feature-flags", {
            "key": FLAG_KEY, "description": "[模拟] 价格页文案", "flagType": "multivariate",
            "enabled": True, "runtime": "both", "variants": [
                {"key": "control", "name": "原文案", "rolloutPercentage": 50},
                {"key": "treatment", "name": "新文案", "rolloutPercentage": 50},
            ],
        })["data"]
    if not admin.request(site_path + "/experiments")["data"]:
        experiment = admin.request(site_path + "/experiments", {
            "name": "[模拟] 价格页购买转化", "featureFlagId": flag["flagId"],
            "primaryGoalId": goal["goalId"], "status": "running",
        })["data"]
        # The preview contains 30 days of history. Only date the experiment just created.
        experiment_id = int(experiment["experimentId"])
        compose("exec", "-T", "postgres", "psql", "-U", "preview", "-d", "rybbit_preview",
                "-v", "ON_ERROR_STOP=1", "-c",
                f"UPDATE experiments SET started_at = now() - interval '30 days' "
                f"WHERE experiment_id = {experiment_id} AND site_id = {int(site_id)}")

    if not admin.request(site_path + "/dashboards"):
        admin.request(site_path + "/dashboards", {
            "name": "[模拟] 增长与转化",
            "config": {"cards": [
                {
                    "id": "trend", "title": "每日访问量", "vizType": "line",
                    "sql": "SELECT toDate(timestamp, 'Asia/Shanghai') AS day, count() AS views "
                           "FROM scoped_events WHERE type = 'pageview' GROUP BY day ORDER BY day",
                    "mapping": {"xColumn": "day", "yColumns": ["views"]},
                    "gridPos": {"x": 0, "y": 0, "w": 7, "h": 7},
                },
                {
                    "id": "actions", "title": "用户行为", "vizType": "table",
                    "sql": "SELECT event_name, count() AS total FROM scoped_events "
                           "WHERE type = 'custom_event' GROUP BY event_name ORDER BY total DESC",
                    "mapping": {}, "gridPos": {"x": 7, "y": 0, "w": 5, "h": 7},
                },
            ]},
        })


def clickhouse(query, data=None):
    return compose("exec", "-T", "clickhouse", "clickhouse-client", "--database", "rybbit_preview",
                   "--query", query, data=data)


def populate_history(site_ids):
    query = f"SELECT count() FROM events WHERE tag = '{TAG}'"
    before = int(clickhouse(query))
    if before:
        print(f"Found {before} marked events. Skipping the historical import.")
        return
    rows = [json.dumps(event, ensure_ascii=False) for event in generate_events(site_ids, datetime.now(timezone.utc))]
    clickhouse("INSERT INTO events SETTINGS async_insert=0 FORMAT JSONEachRow", "\n".join(rows) + "\n")
    if int(clickhouse(query)) != len(rows):
        raise RuntimeError("The number of stored preview events differs from the number generated")
    print(f"Loaded {len(rows)} marked events across {len(site_ids)} sites")


def populate_bot_history(writer_id):
    # Keep the detector's audit stream separate from normal events and funnel counts.
    site_id = int(writer_id)
    existing = clickhouse(f"""
        SELECT count() FROM bot_events
        WHERE site_id = {site_id} AND startsWith(session_id, 'preview-bot-')
    """)
    if int(existing):
        return
    clickhouse(f"""
        INSERT INTO bot_events (
            site_id, timestamp, session_id, user_id, hostname, pathname, country,
            bot_name, bot_operator, bot_purpose, detected_ua_pattern, matched_ua_pattern
        )
        SELECT {site_id}, now() - toIntervalMinute(number * 59 + number % 17),
               concat('preview-bot-', toString(number)), 'preview-synthetic',
               'writer.example.test', arrayElement(['/', '/pricing', '/editor', '/docs'], number % 4 + 1),
               'US', bot.1, bot.2, bot.3, true, bot.1
        FROM (
            SELECT number, arrayElement([
                ('Googlebot', 'Google', 'search'), ('GPTBot', 'OpenAI', 'ai_training'),
                ('OAI-SearchBot', 'OpenAI', 'ai_search'), ('ChatGPT-User', 'OpenAI', 'ai_agent'),
                ('Bingbot', 'Microsoft', 'search'), ('ClaudeBot', 'Anthropic', 'ai_training')
            ], cityHash64(number) % 6 + 1) AS bot
            FROM numbers(720)
        ) SETTINGS async_insert = 0
    """)


def main():
    check_target()
    with TemporaryDirectory() as directory:
        admin = Preview(directory, "admin")
        organization = setup_accounts(admin)
        sites = setup_sites(admin, organization)
        writer = next(site for site in sites if site["domain"] == "writer.example.test")
        setup_team(admin, organization, writer["siteId"])
        for site in sites:
            setup_reports(admin, site["siteId"])
            print(site["siteId"], site["name"])
        admin.request("auth/sign-out", {})
    populate_history([site["siteId"] for site in sites])
    populate_bot_history(writer["siteId"])


if __name__ == "__main__":
    main()
