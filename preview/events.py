"""Deterministic, offline fixtures for the isolated Rybbit 2.10 events table.

All traffic, prices and timings are synthetic. No production data or tracker
requests are used. Supply site IDs in the order below and an aware UTC instant.
"""

from __future__ import annotations

from datetime import datetime, timedelta, timezone
from random import Random
from typing import Iterator, NamedTuple, Sequence
from urllib.parse import urlencode


class DemoSite(NamedTuple):
    hostname: str
    title: str
    daily_visitors: int
    path: str
    page: str
    action: str


SITES = (
    DemoSite("blog.example.test", "个人博客", 52, "/posts/local-ai", "在 NAS 上运行 AI", "article_read"),
    DemoSite("company.example.test", "公司官网", 26, "/solutions", "团队解决方案", "lead_submitted"),
    DemoSite("writer.example.test", "AI 写作工具", 41, "/editor", "写作工作台", "writing"),
    DemoSite("image.example.test", "AI 图片生成工具", 38, "/studio", "创意画布", "image"),
    DemoSite("agent.example.test", "AI Agent 产品", 34, "/runs", "任务调度", "agent"),
    DemoSite("saas.example.test", "SaaS 会员系统", 30, "/workspace", "团队空间", "project_created"),
)
CHINA_TIME = timezone(timedelta(hours=8))
FLAG_KEY = "preview_pricing"
TAG = "preview-synthetic"
AI_MODELS = {"writing": "demo-writer", "image": "demo-image", "agent": "demo-agent"}

# These match the channel labels used by getChannel.ts. All referrer hosts
# deliberately use .test so the generated history contains no live links.
SOURCES = (
    ("wechat", "social", "Organic Social", "微信公众号"),
    ("bilibili", "video", "Organic Video", "B站"),
    ("xiaohongshu", "social", "Organic Social", "小红书"),
    ("zhihu", "social", "Organic Social", "知乎"),
    ("baidu", "organic", "Organic Search", "百度搜索"),
    ("baidu", "cpc", "Paid Search", "百度推广"),
)
LOCATIONS = (
    ("CN-11", "北京", 39.90, 116.41),
    ("CN-31", "上海", 31.23, 121.47),
    ("CN-44", "深圳", 22.54, 114.06),
    ("CN-33", "杭州", 30.27, 120.15),
    ("CN-51", "成都", 30.57, 104.07),
    ("CN-42", "武汉", 30.59, 114.31),
)
DEVICES = (
    ("Mobile", "Android", "14", "Chrome Mobile", "140", 393, 873),
    ("Mobile", "iOS", "18", "Mobile Safari", "18", 390, 844),
    ("Desktop", "Windows", "11", "Chrome", "142", 1920, 1080),
    ("Desktop", "macOS", "15", "Safari", "18", 1512, 982),
    ("Tablet", "iOS", "18", "Mobile Safari", "18", 820, 1180),
)


def landing_source(random: Random, returning: bool) -> dict:
    if random.random() < (0.58 if returning else 0.16):
        return {"referrer": "", "channel": "Direct", "url_parameters": {}, "querystring": ""}

    source, medium, channel, label = random.choices(SOURCES, weights=(26, 19, 15, 11, 21, 8))[0]
    parameters = {
        "utm_source": source,
        "utm_medium": medium,
        "utm_campaign": random.choice(["preview_launch", "preview_tutorial", "preview_membership"]),
        "utm_content": label,
    }
    if source == "baidu":
        parameters["utm_term"] = random.choice(["AI 创作", "智能办公", "独立开发"])
    return {
        "referrer": f"https://{source}.example.test/",
        "channel": channel,
        "url_parameters": parameters,
        "querystring": "?" + urlencode(parameters),
    }


def visit_activity(
    site: DemoSite,
    random: Random,
    variant: str,
    member: bool,
    returning: bool,
    subscribed: bool,
    renewal_due: bool,
) -> list[dict]:
    """Build one ordered journey. Only pageview rows advance the page context."""
    activity = [{"type": "pageview", "pathname": "/", "page_title": site.title}]
    bounce = not member and random.random() < 0.36
    if random.random() < 0.70:
        # Synthetic distributions for exercising charts, never real measurements.
        ttfb = random.randint(120, 1340)
        fcp = ttfb + random.randint(170, 1100)
        activity.append({
            "type": "performance",
            "props": {"measurement": "simulated"},
            "ttfb": ttfb,
            "fcp": fcp,
            "lcp": fcp + random.randint(180, 2420),
            "cls": round(random.triangular(0, 0.34, 0.025), 3),
            "inp": None if bounce else random.randint(40, 490),
        })
    if bounce:
        return activity

    # A returning customer's conversion can belong to an earlier exposure.
    if not returning:
        activity.append({
            "event_name": "feature_flag_exposure",
            "props": {"key": FLAG_KEY, "value": variant, "reason": "variant", "version": 1},
        })
    if member:
        activity.append({"event_name": "login" if returning else "signup", "props": {"method": "email"}})

    if random.random() < 0.78:
        activity.append({"type": "pageview", "pathname": site.path, "page_title": site.page})
        if site.action in AI_MODELS:
            task = {"task": site.action, "model": AI_MODELS[site.action]}
            activity.append({"event_name": "ai_task_started", "props": task})
            if random.random() < 0.09:
                failure = random.choice(["timeout", "capacity", "invalid_input"])
                activity.append({"event_name": "ai_task_failed", "props": {**task, "reason": failure}})
                if failure == "timeout":
                    activity.append({
                        "type": "error",
                        "event_name": "PreviewTimeoutError",
                        "props": {"message": "[模拟] 模型请求超时", "fileName": "preview.js", "lineNumber": 42},
                    })
            else:
                activity.append({
                    "event_name": "ai_task_completed",
                    "props": {
                        **task,
                        "duration_ms": random.randint(750, 18000),
                        "input_tokens": random.randint(68, 1300),
                        "output_tokens": 0 if site.action == "image" else random.randint(100, 2200),
                        "cost_cny": round(random.uniform(0.005, 0.27), 3),
                    },
                })
                if not subscribed:
                    activity.append({"event_name": "free_quota_consumed", "props": {"units": 1}})
        elif random.random() < (0.22 if site.action == "lead_submitted" else 0.83):
            activity.append({"event_name": site.action})

    weekly_plan = {"plan": "preview_weekly", "currency": "CNY", "amount": 19}
    if renewal_due:
        activity.append({"type": "pageview", "pathname": "/account", "page_title": "会员中心"})
        activity.append({"event_name": "subscription_renewed", "props": weekly_plan})
    elif not subscribed and random.random() < 0.43:
        activity.append({"type": "pageview", "pathname": "/pricing", "page_title": "会员价格"})
        if member and random.random() < (0.34 if variant == "treatment" else 0.28):
            activity.append({"event_name": "purchase", "props": weekly_plan})
            activity.append({"type": "pageview", "pathname": "/thanks", "page_title": "开通成功"})
    return activity


def generate_events(site_ids: Sequence[int], now: datetime) -> Iterator[dict]:
    """Yield JSONEachRow-compatible dictionaries for the last 30 Shanghai calendar days."""
    if now.utcoffset() is None:
        raise ValueError("Supply a timezone-aware timestamp")
    if len(site_ids) != len(SITES) or len(set(site_ids)) != len(SITES):
        raise ValueError("Expected six distinct preview site IDs")
    if not all(type(site_id) is int and 1 <= site_id <= 65535 for site_id in site_ids):
        raise ValueError("Preview site IDs must be positive UInt16 values")

    random = Random(2100)
    local_now = now.astimezone(CHINA_TIME)
    today = local_now.replace(hour=0, minute=0, second=0, microsecond=0)
    return_days = [(1, 0.34), (3, 0.22), (7, 0.16), (14, 0.11), (21, 0.08), (28, 0.06)]

    for site_id, site in zip(site_ids, SITES):
        for days_ago in range(29, -1, -1):
            cohort = today - timedelta(days=days_ago)
            weekday_factor = 0.80 if cohort.weekday() >= 5 else 1.0
            campaign_factor = 1.6 if days_ago in (22, 11, 4) else 1.0
            volume = site.daily_visitors * weekday_factor * campaign_factor * random.uniform(0.8, 1.2)
            for visitor_number in range(round(volume)):
                identity = f"{site_id}-{cohort:%Y%m%d}-{visitor_number:03d}"
                member = random.random() < 0.41
                variant = random.choice(["control", "treatment"])
                region, city, latitude, longitude = random.choice(LOCATIONS)
                device, system, system_version, browser, browser_version, width, height = random.choices(
                    DEVICES, weights=(38, 19, 25, 12, 6)
                )[0]
                visitor = {
                    "site_id": site_id,
                    "hostname": site.hostname,
                    "tag": TAG,
                    "visitor_id": f"preview-visitor-{identity}",
                    "user_id": f"preview-device-{identity}",
                    "identified_user_id": f"preview-member-{identity}" if member else "",
                    "feature_flags": {FLAG_KEY: variant},
                    "device_type": device,
                    "operating_system": system,
                    "operating_system_version": system_version,
                    "browser": browser,
                    "browser_version": browser_version,
                    "screen_width": width,
                    "screen_height": height,
                    "language": "zh-CN",
                    "country": "CN",
                    "region": region,
                    "city": city,
                    "lat": latitude,
                    "lon": longitude,
                    "timezone": "Asia/Shanghai",
                    "ip": None,
                }

                last_payment_day = None
                visit_days = [0] + [day for day, chance in return_days if day <= days_ago and random.random() < chance]
                for visit_day in visit_days:
                    returning = visit_day > 0
                    subscribed = last_payment_day is not None
                    renewal_due = subscribed and visit_day - last_payment_day >= 7
                    activity = visit_activity(site, random, variant, member, returning, subscribed, renewal_due)
                    source = landing_source(random, returning)
                    visit_date = cohort + timedelta(days=visit_day)
                    offsets = [0]
                    for step in activity[1:]:
                        delay = 5 if step.get("type") == "performance" else random.randint(6, 65)
                        offsets.append(offsets[-1] + delay)

                    # Leave space before local midnight. Today's visits may still be
                    # underway, so emit only steps that have already occurred.
                    start_seconds = random.triangular(0, 86400 - offsets[-1] - 1, 15 * 3600)
                    start = visit_date + timedelta(seconds=start_seconds)
                    if visit_date == today and visitor_number == 0 and not returning:
                        # A fresh landing on each site populates the realtime panel.
                        start = local_now

                    for index, step in enumerate(activity):
                        instant = start + timedelta(seconds=offsets[index])
                        if instant > local_now:
                            break
                        if step.get("type") == "pageview":
                            pathname = step["pathname"]
                            page_title = step["page_title"]
                        if step.get("event_name") in ("purchase", "subscription_renewed"):
                            last_payment_day = visit_day
                        utc_time = instant.astimezone(timezone.utc).strftime("%Y-%m-%d %H:%M:%S.%f")[:-3]
                        yield {
                            **visitor,
                            "session_id": f"preview-session-{identity}-{visit_day}",
                            "timestamp": utc_time[:19],
                            "timestamp_ms": utc_time,
                            "pathname": pathname,
                            "page_title": page_title,
                            "channel": "Direct",
                            "referrer": "",
                            "querystring": "",
                            "url_parameters": {},
                            **(source if index == 0 else {}),
                            "type": "custom_event",
                            "event_name": "",
                            **step,
                            "props": {"synthetic": True, **step.get("props", {})},
                        }
