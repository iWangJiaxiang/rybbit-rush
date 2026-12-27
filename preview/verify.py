"""Check normal read paths and role boundaries on a freshly seeded preview."""
from datetime import datetime, timedelta
from tempfile import TemporaryDirectory
from urllib.parse import quote

from events import CHINA_TIME, FLAG_KEY, SITES
from seed import Preview, check_target, clickhouse


def check_admin(admin):
    sites = admin.request("admin/sites")
    assert {site["domain"] for site in sites} == {fixture.hostname for fixture in SITES}
    assert all(not site["public"] for site in sites)
    counts = clickhouse("""
        SELECT site_id, countIf(timestamp >= now() - INTERVAL 24 HOUR), count()
        FROM events WHERE timestamp BETWEEN now() - INTERVAL 30 DAY AND now()
        GROUP BY site_id
    """)
    for row in counts.splitlines():
        site_id, last_day, last_month = map(int, row.split())
        site = next(site for site in sites if site["siteId"] == site_id)
        assert site["eventsLast24Hours"] == last_day and site["eventsLast30Days"] == last_month
    assert all(site["eventsLast30Days"] > 0 for site in sites)
    writer = next(site for site in sites if site["domain"] == "writer.example.test")
    assert writer["sessionReplay"]
    print("Admin counts agree with ClickHouse for all six sites")
    return writer


def check_analytics(admin, writer, dates):
    site_id = writer["siteId"]
    prefix = f"sites/{site_id}/"

    def report(path, extra=""):
        return admin.request(prefix + path + dates + extra)["data"]

    overview = report("overview")
    assert overview["sessions"] > overview["users"] > 0
    assert admin.request(prefix + "live-user-count")["count"] >= 0
    assert any(page["key"] == "/editor" for page in report("pages")["data"])
    sources = report("metric", "&parameter=utm_source")["data"]
    assert {"wechat", "bilibili", "xiaohongshu", "zhihu", "baidu"} <= {item["value"] for item in sources}
    assert report("events/overview")["event_names"] >= 5
    assert report("sessions")
    visitor = next(user for user in report("users") if user["tag"] == "preview-synthetic")
    assert report("users/" + quote(visitor["effective_user_id"], safe=""))
    assert report("retention")["cohorts"]
    assert admin.request(prefix + "journeys" + dates)["totalSessions"] > 0
    steps = report("funnels")[0]["steps"]
    funnel = admin.request(prefix + "funnels/analyze" + dates, {"steps": steps})["data"]
    purchases = report("goals")[0]["total_conversions"]
    assert funnel[0]["sessions"] >= funnel[1]["sessions"] >= funnel[2]["sessions"] == purchases > 0
    print("Sessions, users, purchases:", overview["sessions"], overview["users"], purchases)

    assignment = admin.request(prefix + "feature-flags/evaluate", {"anonymousId": "preview-demo"})
    assert assignment["flags"][FLAG_KEY]["variant"] in {"control", "treatment"}
    experiment_id = report("experiments")[0]["experimentId"]
    result = report(f"experiments/{experiment_id}/results", "&window=range")
    assert {entry["variant"] for entry in result["variants"]} == {"control", "treatment"}
    assert all(entry["units"] > 0 for entry in result["variants"])
    assert 0 < result["totalConversions"] <= result["totalUnits"]
    print("A/B units and conversions:", result["totalUnits"], result["totalConversions"])


def check_cards(admin, writer, start, end):
    prefix = f"sites/{writer['siteId']}/dashboards"
    dashboard = next(item for item in admin.request(prefix) if item["name"] == "[模拟] 增长与转化")
    cards = dashboard["config"]["cards"]
    assert len(cards) == 2
    # Dashboard cards inherit the date picker. The SQL endpoint only scopes sites.
    bounded_events = (
        "(SELECT * FROM scoped_events WHERE toDate(timestamp, 'Asia/Shanghai') "
        f"BETWEEN '{start}' AND '{end}')"
    )
    for card in cards:
        query = {"query": card["sql"], "startDate": start, "endDate": end, "timeZone": "Asia/Shanghai"}
        result = admin.request(prefix + "/run-card", query)
        assert result["data"]
        direct = admin.request(f"organizations/{writer['organizationId']}/analytics/query", {
            "query": card["sql"].replace("FROM scoped_events", "FROM " + bounded_events),
            "siteId": writer["siteId"],
        })
        assert result["data"] == direct["data"]
    print("Both dashboard cards agree with scoped SQL")


def check_enhanced_reports(reader, writer_id, other_id, dates):
    config = reader.request("config")
    for key in ("pagesEnabled", "botsEnabled", "webVitalsEnabled", "heatmapsEnabled"):
        assert config[key], key
    assert not config["gscEnabled"] and not config["oidcProviderName"] and not config["totpEnrollmentEnabled"]
    fields = {"pages/summary": "pageviews", "bots/overview": "ai_requests", "performance/overview": "lcp_p75"}
    for report, metric in fields.items():
        path = f"sites/{writer_id}/{report}"
        assert reader.request(path + dates)["data"][metric] > 0
        reader.request(f"sites/{other_id}/{report}" + dates, expected=(403,))
        empty_dates = "?start_date=2000-01-01&end_date=2000-01-01&time_zone=UTC"
        assert not reader.request(path + empty_dates)["data"].get(metric)
    reader.request(f"sites/{writer_id}/gsc/status", expected=(404,))
    print("Pages, Bots and Web Vitals return scoped data and empty periods correctly")


def main():
    check_target()
    end = datetime.now(CHINA_TIME).date()
    start = end - timedelta(days=29)
    dates = f"?start_date={start}&end_date={end}&time_zone=Asia%2FShanghai"
    with TemporaryDirectory() as directory:
        admin = Preview(directory, "admin")
        admin.login()
        try:
            writer = check_admin(admin)
            other = next(site for site in admin.request("admin/sites") if site["siteId"] != writer["siteId"])
            check_analytics(admin, writer, dates)
            check_cards(admin, writer, str(start), str(end))
        finally:
            admin.request("auth/sign-out", {})
        assert admin.request("auth/get-session") is None
        admin.request("admin/sites", expected=(401,))

        member = Preview(directory, "member")
        member.login()
        try:
            studio = member.request("organizations")[0]
            assert studio["role"] == "viewer"
            assert [site["domain"] for site in studio["sites"]] == ["writer.example.test"]
            assert member.request(f"sites/{writer['siteId']}/overview" + dates)["data"]["users"] > 0
            check_enhanced_reports(member, writer["siteId"], other["siteId"], dates)
            member.request("admin/sites", expected=(401,))
        finally:
            member.request("auth/sign-out", {})
        print("Team viewer, signed-out access and administrator roles agree with the preview setup")


if __name__ == "__main__":
    main()
