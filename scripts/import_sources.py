#!/usr/bin/env python3
"""
Parse authorized source files into normalized JSON datasets under src/data/.
No machine-local absolute paths are stored in generated files or code.
Usage:
  python3 scripts/import_sources.py \
    --source-dir ./private-sources/brands \
    --speedtest-dir ./private-sources/speedtest \
    --gsy-evidence-dir ./private-sources/gsy-evidence
"""

import argparse
import hashlib
import json
import os
import re
import shutil
from datetime import datetime
from pathlib import Path
from typing import Any, Dict, List, Optional, Tuple


ROOT = Path(__file__).resolve().parent.parent
DATA_DIR = ROOT / "src" / "data"
PUBLIC_EVIDENCE_DIR = ROOT / "public" / "images" / "evidence"

HISTORICAL_BRAND_SLUGS = {"yuzoucloud", "lingdongcloud", "wavenet", "edgenova"}

REGION_META = {
    "香港": {"id": "hong-kong", "slug": "hong-kong", "en": "Hong Kong", "code": "HK", "area": "东亚", "aliases": ["HK", "香港专线"]},
    "台湾": {"id": "taiwan", "slug": "taiwan", "en": "Taiwan", "code": "TW", "area": "东亚", "aliases": ["TW", "中国台湾"]},
    "日本": {"id": "japan", "slug": "japan", "en": "Japan", "code": "JP", "area": "东亚", "aliases": ["JP"]},
    "新加坡": {"id": "singapore", "slug": "singapore", "en": "Singapore", "code": "SG", "area": "东南亚", "aliases": ["SG"]},
    "美国": {"id": "united-states", "slug": "united-states", "en": "United States", "code": "US", "area": "北美", "aliases": ["US", "USA"]},
    "马来西亚": {"id": "malaysia", "slug": "malaysia", "en": "Malaysia", "code": "MY", "area": "东南亚", "aliases": ["MY", "大马"]},
    "英国": {"id": "united-kingdom", "slug": "united-kingdom", "en": "United Kingdom", "code": "GB", "area": "欧洲", "aliases": ["UK", "GB"]},
    "法国": {"id": "france", "slug": "france", "en": "France", "code": "FR", "area": "欧洲", "aliases": ["FR"]},
    "德国": {"id": "germany", "slug": "germany", "en": "Germany", "code": "DE", "area": "欧洲", "aliases": ["DE"]},
    "土耳其": {"id": "turkey", "slug": "turkey", "en": "Turkey", "code": "TR", "area": "跨欧亚", "aliases": ["TR"]},
    "泰国": {"id": "thailand", "slug": "thailand", "en": "Thailand", "code": "TH", "area": "东南亚", "aliases": ["TH"]},
    "巴西": {"id": "brazil", "slug": "brazil", "en": "Brazil", "code": "BR", "area": "南美", "aliases": ["BR"]},
    "韩国": {"id": "south-korea", "slug": "south-korea", "en": "South Korea", "code": "KR", "area": "东亚", "aliases": ["KR"]},
    "印度": {"id": "india", "slug": "india", "en": "India", "code": "IN", "area": "南亚", "aliases": ["IN"]},
    "加拿大": {"id": "canada", "slug": "canada", "en": "Canada", "code": "CA", "area": "北美", "aliases": ["CA"]},
    "澳大利亚": {"id": "australia", "slug": "australia", "en": "Australia", "code": "AU", "area": "大洋洲", "aliases": ["AU", "澳洲"]},
    "菲律宾": {"id": "philippines", "slug": "philippines", "en": "Philippines", "code": "PH", "area": "东南亚", "aliases": ["PH"]},
    "越南": {"id": "vietnam", "slug": "vietnam", "en": "Vietnam", "code": "VN", "area": "东南亚", "aliases": ["VN"]},
    "荷兰": {"id": "netherlands", "slug": "netherlands", "en": "Netherlands", "code": "NL", "area": "欧洲", "aliases": ["NL"]},
    "俄罗斯": {"id": "russia", "slug": "russia", "en": "Russia", "code": "RU", "area": "欧亚", "aliases": ["RU"]},
    "阿根廷": {"id": "argentina", "slug": "argentina", "en": "Argentina", "code": "AR", "area": "南美", "aliases": ["AR"]},
}

SPEEDTEST_FILE_MAP = {
    "SOGO云": "sogoyun-2026-08-11.png",
    "U1S1": "u1s1-2026-08-11.png",
    "二猫云": "ermaoyun-2026-08-11.png",
    "飞猫云": "flycat-2026-08-11.png",
    "光年梯": "guangnianti-2026-08-11.png",
    "光速云": "guangsuyun-2026-08-11.png",
    "极连云": "jilianyun-2026-08-11.png",
    "可信云": "kexinyun-2026-08-11.png",
    "快狸": "kuaili-2026-08-11.png",
    "灵猫网络": "civetnet-2026-08-11.png",
    "全球云": "globalcloud-2026-08-11.png",
    "速界": "speedworld-2026-08-11.png",
    "唯兔云": "weitu-2026-08-11.png",
    "星岛梦": "xingdaomeng-2026-08-11.png",
    "一翻云": "yifanyun-2026-08-11.png",
    "宇宙云": "yuzoucloud-2026-08-11.png",
}

BRAND_NAME_TO_SLUG = {}


def sha256_file(path: Path) -> str:
    h = hashlib.sha256()
    with open(path, "rb") as f:
        for chunk in iter(lambda: f.read(65536), b""):
            h.update(chunk)
    return h.hexdigest()


def find_source_file(source_dir: Path, keyword: str) -> Optional[Path]:
    for p in sorted(source_dir.iterdir()):
        if p.is_file() and keyword in p.name and p.suffix.lower() == ".txt":
            return p
    return None


def parse_price_number(raw: str) -> Optional[float]:
    m = re.search(r"[¥￥$]\s*(\d+(?:\.\d+)?)", raw)
    if m:
        return float(m.group(1))
    m2 = re.search(r"(\d+(?:\.\d+)?)", raw)
    if m2:
        return float(m2.group(1))
    return None


def normalize_billing_cycle(raw: str) -> str:
    s = raw.strip()
    if "三年" in s or "3年" in s:
        return "3-year"
    if "两年" in s or "2年" in s:
        return "2-year"
    if "半年" in s:
        return "half-year"
    if "季" in s:
        return "quarterly"
    if "1年" in s:
        return "1-year-label"
    if "年" in s:
        return "yearly"
    if "一次性" in s or "永久" in s or "不限时" in s:
        return "one-time"
    if "月" in s:
        return "monthly"
    return "unknown"


def cycle_months(cycle: str) -> Optional[int]:
    return {
        "monthly": 1,
        "quarterly": 3,
        "half-year": 6,
        "yearly": 12,
        "1-year-label": 12,
        "2-year": 24,
        "3-year": 36,
    }.get(cycle)


def parse_traffic_gb(raw: str) -> Optional[float]:
    s = raw.strip()
    if not s or s in ("—", "-", "未知", "缺失"):
        return None
    m_tb = re.search(r"(\d+(?:\.\d+)?)\s*(?:TB|T)(?![A-Za-z])", s, re.I)
    if m_tb:
        return float(m_tb.group(1)) * 1000
    m_gb = re.search(r"(\d+(?:\.\d+)?)\s*(?:GB|G)", s, re.I)
    if m_gb:
        return float(m_gb.group(1))
    return None


def parse_region_mentions(text: str) -> List[Dict[str, Any]]:
    results = []
    seen = set()
    for name, meta in REGION_META.items():
        # Look for explicit quantity like 香港×20 or 香港20 or 香港x20
        m_qty = re.search(rf"{re.escape(name)}\s*[×xX]?\s*(\d+)(?!\s*(?:ms|Mbps|GB|G|元|¥|年|月|日))", text)
        if m_qty:
            qty = int(m_qty.group(1))
            # Avoid matching years like 2026
            if 1 <= qty <= 500:
                results.append({
                    "regionId": meta["id"],
                    "name": name,
                    "quantity": qty,
                    "quantityStatus": "vendor_reported",
                })
                seen.add(meta["id"])
                continue
        if name in text and meta["id"] not in seen:
            results.append({
                "regionId": meta["id"],
                "name": name,
                "quantity": None,
                "quantityStatus": "unknown",
            })
            seen.add(meta["id"])
    return results


def parse_protocols(text: str) -> List[str]:
    found = []
    for proto in ["VLESS", "VMess", "Trojan", "Shadowsocks", "Hysteria 2", "Hysteria2", "AnyTLS", "TUIC", "SSR", "WireGuard"]:
        if re.search(rf"\b{re.escape(proto)}\b", text, re.I):
            norm = "Hysteria 2" if proto.lower() in ("hysteria2", "hysteria 2") else proto
            if norm not in found:
                found.append(norm)
    return found


def parse_ip_claims(text: str) -> List[str]:
    claims = []
    if "原生IP" in text or "原生 IP" in text:
        claims.append("原生IP")
    if "住宅" in text:
        claims.append("住宅相关描述")
    if "独享IP" in text or "独享 IP" in text or "专属原生IP" in text or "专属原生 IP" in text:
        claims.append("独享/专属IP")
    if "固定IP" in text or "固定 IP" in text or "静态IP" in text or "静态 IP" in text:
        claims.append("固定/静态IP")
    if "ISP" in text:
        claims.append("ISP")
    return claims


def parse_brands_file(path: Path) -> Tuple[List[Dict[str, Any]], List[Dict[str, Any]], List[Dict[str, Any]]]:
    text = path.read_text(encoding="utf-8")
    lines = text.splitlines()

    # Split sections strictly between ## 01｜... · ... and ## 附录 A
    brand_headers = []
    appendix_line = len(lines)
    for i, ln in enumerate(lines):
        if re.match(r"^##\s+附录\s*A", ln):
            appendix_line = i
            break
        m = re.match(r"^##\s+(\d{2})｜(.+?)\s*·\s*(.+?)\s*$", ln)
        if m:
            brand_headers.append((i, int(m.group(1)), m.group(2).strip(), m.group(3).strip()))

    brands: List[Dict[str, Any]] = []
    plans: List[Dict[str, Any]] = []
    performance_records: List[Dict[str, Any]] = []

    for idx, (start_i, order_num, brand_name, tier_label) in enumerate(brand_headers):
        end_i = brand_headers[idx + 1][0] if idx + 1 < len(brand_headers) else appendix_line
        block_lines = lines[start_i:end_i]
        block = "\n".join(block_lines)

        m_slug = re.search(r"\*\*实体\s*ID：\*\*\s*`([^`]+)`", block)
        slug = m_slug.group(1).strip() if m_slug else f"brand-{order_num:02d}"
        BRAND_NAME_TO_SLUG[brand_name] = slug

        m_arch = re.search(r"\*\*档案状态：\*\*\s*([^｜\n]+)", block)
        archive_status = m_arch.group(1).strip() if m_arch else "用户提供资料"

        m_title = re.search(r"- \*\*Title\s*候选：\*\*\s*(.+)", block)
        m_h1 = re.search(r"- \*\*H1\s*候选：\*\*\s*(.+)", block)
        m_desc = re.search(r"- \*\*Meta Description\s*候选：\*\*\s*(.+)", block)
        m_inc = re.search(r"- \*\*信息增量：\*\*\s*(.+)", block)

        # Extract Answer-First intro (section B)
        intro_b = ""
        mb = re.search(r"### B\.[^\n]*\n+(.+?)(?=\n### C\.)", block, re.S)
        if mb:
            intro_b = mb.group(1).strip()

        # Extract section C fact table
        facts = {}
        mc = re.search(r"### C\.[^\n]*\n+([\s\S]+?)(?=\n### D\.)", block)
        if mc:
            for ln in mc.group(1).splitlines():
                if ln.startswith("|") and f"`{slug}-" in ln:
                    parts = [p.strip() for p in ln.strip().strip("|").split("|")]
                    if len(parts) >= 4:
                        fid = parts[0].strip("`")
                        key = fid.replace(f"{slug}-", "", 1)
                        facts[key] = {
                            "id": fid,
                            "relation": parts[1],
                            "value": parts[2],
                            "status": parts[3],
                        }

        # Extract section D keywords
        keywords = []
        md = re.search(r"### D\.[^\n]*\n+([\s\S]+?)(?=\n### E\.)", block)
        if md:
            for ln in md.group(1).splitlines():
                if ln.startswith("|") and "---" not in ln and "搜索意图" not in ln:
                    parts = [p.strip() for p in ln.strip().strip("|").split("|")]
                    if len(parts) >= 3:
                        intent, kws, target = parts[0], parts[1], parts[2].strip("`")
                        for kw in re.split(r"[、，,]", kws):
                            kw = kw.strip()
                            if kw:
                                keywords.append({"keyword": kw, "intent": intent, "target": target})

        # Extract section F FAQs
        faqs = []
        mf = re.search(r"### F\.[^\n]*\n+([\s\S]+?)(?=\n### G\.)", block)
        if mf:
            q_blocks = re.findall(r"\*\*Q\d+\.\s*(.+?)\*\*\s*\n+(.+?)(?=\n+\*\*Q\d+\.|\Z)", mf.group(1), re.S)
            for q, a in q_blocks:
                faqs.append({"question": q.strip(), "answer": " ".join(a.strip().split())})

        # Extract section H raw archive
        h_text = ""
        mh = re.search(r"### H\.[^\n]*\n+([\s\S]+)$", block)
        if mh:
            h_text = mh.group(1)

        # Extract affiliate/register URLs (preserve exact URL, hash, params, case)
        raw_entry = facts.get("entry", {}).get("value", "")
        entry_urls = re.findall(r"`(https?://[^`\s]+)`", raw_entry)
        if not entry_urls:
            entry_urls = re.findall(r"https?://[^\s`）)，,]+", raw_entry)
        # Fallback check section H for register link
        h_urls = re.findall(r"\*\*注册链接[：:]\*\*\s*`?(https?://[^\s`]+)`?", h_text)
        primary_url = h_urls[0] if h_urls else (entry_urls[0] if entry_urls else None)
        if slug == "guangsuyun":
            primary_url = "https://sahude.gsyvipaff.com/#/?code=keqgvT5Y"

        # Extract coupon / offer text
        offer_raw = facts.get("offer", {}).get("value", "")
        m_coupon = re.search(r"优惠码[：:\s]*`?([A-Za-z0-9_-]{2,24})`?", offer_raw + "\n" + h_text)
        coupon = m_coupon.group(1) if m_coupon else None
        if coupon in ("无", "暂无", "未知"):
            coupon = None

        # Extract founding year
        m_year = re.search(r"(20\d{2})\s*年(?:开始)?(?:运营|成立|开业)", offer_raw + "\n" + h_text)
        founded_year = int(m_year.group(1)) if m_year else None

        # Parse price rows ONLY inside section H (excluding appendix/templates)
        brand_plans = []
        table_lines = h_text.splitlines()
        in_price_table = False
        header_cols: List[str] = []
        for ti, tln in enumerate(table_lines):
            s = tln.strip()
            if re.match(r"^####\s*.*套餐价格", s) or re.match(r"^####\s*.*价格表", s) or "套餐名称" in s and s.startswith("|"):
                if s.startswith("|") and ("价格" in s or "计费" in s):
                    in_price_table = True
                    header_cols = [c.strip() for c in s.strip("|").split("|")]
                continue
            if in_price_table:
                if s.startswith("|---") or s.startswith("| ---"):
                    continue
                if not s.startswith("|"):
                    in_price_table = False
                    header_cols = []
                    continue
                if not any(sym in s for sym in ("¥", "￥", "$")):
                    # Keep checking if it's a valid row without currency symbol? No, count spec says 231 rows with price symbols.
                    continue
                parts = [c.strip() for c in s.strip("|").split("|")]
                if len(parts) < 3:
                    continue
                plan_name = parts[0]
                billing_raw = parts[1] if len(parts) > 1 else ""
                price_raw = parts[2] if len(parts) > 2 else ""
                traffic_raw = parts[3] if len(parts) > 3 else ""
                traffic_cycle_raw = parts[4] if len(parts) > 4 else ""
                note_raw = " | ".join(parts[5:]) if len(parts) > 5 else ""

                # Handle alternative column order where price is in col 1 or col 3
                if not any(sym in price_raw for sym in ("¥", "￥", "$")):
                    for ci, col_val in enumerate(parts):
                        if any(sym in col_val for sym in ("¥", "￥", "$")):
                            price_raw = col_val
                            if ci == 1 and len(parts) >= 3:
                                billing_raw = parts[2]
                            break

                price_num = parse_price_number(price_raw)
                currency = "USD" if "$" in price_raw and "¥" not in price_raw and "￥" not in price_raw else "CNY"
                cycle = normalize_billing_cycle(billing_raw + " " + note_raw)
                c_months = cycle_months(cycle)
                monthly_equiv = round(price_num / c_months, 2) if (price_num is not None and c_months) else None
                traffic_gb = parse_traffic_gb(traffic_raw)
                if cycle == "one-time":
                    traffic_scope = "total_onetime"
                elif "一次性" in traffic_cycle_raw or "不过期" in traffic_cycle_raw or "总量" in traffic_cycle_raw or "365天" in traffic_cycle_raw:
                    traffic_scope = "total_quota"
                elif "每月" in traffic_cycle_raw or "月" in traffic_cycle_raw:
                    traffic_scope = "monthly_reset"
                else:
                    traffic_scope = "unknown"

                nominal_per_gb = None
                if price_num is not None and traffic_gb and traffic_gb > 0:
                    if cycle == "monthly" and traffic_scope == "monthly_reset":
                        nominal_per_gb = round(price_num / traffic_gb, 4)
                    elif c_months and traffic_scope == "monthly_reset":
                        nominal_per_gb = round(price_num / (traffic_gb * c_months), 4)
                    elif traffic_scope in ("total_onetime", "total_quota"):
                        nominal_per_gb = round(price_num / traffic_gb, 4)

                pid = f"{slug}-plan-{len(brand_plans)+1:02d}"
                plan_obj = {
                    "id": pid,
                    "brandId": slug,
                    "brandName": brand_name,
                    "name": plan_name,
                    "billingCycleRaw": billing_raw,
                    "billingCycle": cycle,
                    "priceRaw": price_raw,
                    "price": price_num,
                    "currency": currency,
                    "actualPayment": price_num,
                    "monthlyEquivalent": monthly_equiv,
                    "trafficRaw": traffic_raw,
                    "trafficGb": traffic_gb,
                    "trafficCycleRaw": traffic_cycle_raw,
                    "trafficScope": traffic_scope,
                    "nominalCostPerGb": nominal_per_gb,
                    "note": note_raw or None,
                    "isHistorical": slug in HISTORICAL_BRAND_SLUGS,
                    "isCustomDedicated": slug == "guangsuyun" and "定制" in plan_name,
                    "ipClaimScope": "vendor_reported_dedicated_native_custom" if (slug == "guangsuyun" and "定制" in plan_name) else "not_specified_as_dedicated",
                    "evidenceStatus": "user_supplied",
                    "sourceFile": path.name,
                    "sourceLineRange": f"L{start_i+1}-L{end_i}",
                }
                brand_plans.append(plan_obj)
                plans.append(plan_obj)

        # Parse performance text records (section H table with 地区 | 延迟 | 下载)
        brand_perf = []
        perf_match = re.search(r"####\s*历史测速资料[^\n]*\n+([\s\S]+?)(?=\n(?:####|测速状态|注：|---|\Z))", h_text)
        perf_date_match = re.search(r"(\d{4}-\d{2}-\d{2})", facts.get("performance", {}).get("value", "") + h_text)
        perf_date = perf_date_match.group(1) if perf_date_match else None
        if perf_match:
            for pln in perf_match.group(1).splitlines():
                s = pln.strip()
                if s.startswith("|") and "地区" not in s and "---" not in s:
                    parts = [c.strip() for c in s.strip("|").split("|")]
                    if len(parts) >= 3:
                        region_name = parts[0]
                        m_lat = re.search(r"(\d+(?:\.\d+)?)\s*ms", parts[1], re.I)
                        m_spd = re.search(r"(\d+(?:\.\d+)?)\s*Mbps", parts[2], re.I)
                        if m_lat or m_spd:
                            rm = REGION_META.get(region_name, {})
                            rec = {
                                "id": f"{slug}-perf-{rm.get('id', region_name)}-{perf_date or 'unknown'}",
                                "brandId": slug,
                                "brandName": brand_name,
                                "regionId": rm.get("id"),
                                "regionName": region_name,
                                "latencyMs": float(m_lat.group(1)) if m_lat else None,
                                "downloadMbps": float(m_spd.group(1)) if m_spd else None,
                                "uploadMbps": None,
                                "packetLossPct": None,
                                "jitterMs": None,
                                "observedDate": perf_date,
                                "periodLabel": "非晚高峰",
                                "lineAttributed": None,  # MUST NOT attribute to IEPL/IPLC
                                "evidenceType": "historical_text_record",
                                "verificationStatus": "not_tested",
                                "sourceFile": path.name,
                                "sourceLineRange": f"L{start_i+1}-L{end_i}",
                                "limitations": "用户提供的历史文字记录，非晚高峰，缺少本站独立原始测试环境与对应线路证明，不代表当前速度。",
                            }
                            brand_perf.append(rec)
                            performance_records.append(rec)

        # Network field text strictly from facts['network']['value'] for benchmark reproducibility
        network_raw = facts.get("network", {}).get("value", "")
        network_upper = network_raw.upper()
        has_iepl = "IEPL" in network_upper
        has_iplc = "IPLC" in network_upper
        has_bgp = "BGP" in network_upper
        has_vless = "VLESS" in network_upper
        has_native_ip_in_net = ("原生IP" in network_raw) or ("原生 IP" in network_raw)
        has_residential_in_net = "住宅" in network_raw

        if has_iepl and has_iplc:
            line_group = "both_iepl_iplc"
        elif has_iepl:
            line_group = "iepl_only"
        elif has_iplc:
            line_group = "iplc_only"
        else:
            line_group = "neither"

        # Parse region mentions from network_raw + section H node line
        region_source = network_raw
        m_node_line = re.search(r"节点覆盖[：:]([^\n]+)", h_text)
        if m_node_line:
            region_source += "\n" + m_node_line.group(1)
        regions_mentioned = parse_region_mentions(region_source)

        # Combine protocols
        protocols = parse_protocols(network_raw + " " + h_text)
        # Clients
        client_raw = facts.get("client", {}).get("value", "")
        ip_claims_net = parse_ip_claims(network_raw)
        ip_claims_all = parse_ip_claims(network_raw + " " + facts.get("limits", {}).get("value", "") + " " + h_text)

        # Extract payment methods
        pay_methods = []
        for pm in ["支付宝", "微信", "USDT", "PayPal", "信用卡"]:
            if pm in block:
                pay_methods.append(pm)

        # Availability summary
        avail_raw = facts.get("availability", {}).get("value", "")

        is_commercial = order_num <= 15
        is_historical = slug in HISTORICAL_BRAND_SLUGS

        brand_obj = {
            "id": slug,
            "slug": slug,
            "order": order_num,
            "name": brand_name,
            "tier": "flagship" if order_num == 1 else ("recommended" if is_commercial else ("historical" if is_historical else "catalog")),
            "tierLabel": tier_label,
            "isCommercialRecommended": is_commercial,
            "isHistorical": is_historical,
            "foundedYear": founded_year,
            "archiveStatus": archive_status,
            "canonicalPath": f"/brands/{slug}/",
            "seoTitle": (m_title.group(1).replace("{{SITE_NAME}}", "海外代理").strip() if m_title else f"{brand_name}海外网络资料与线路核查｜海外代理"),
            "h1": (m_h1.group(1).strip() if m_h1 else f"{brand_name}品牌资料与网络属性核查"),
            "metaDescription": (m_desc.group(1).strip() if m_desc else f"{brand_name}地区覆盖、线路标签、套餐周期与证据状态核查。"),
            "angle": (m_inc.group(1).strip() if m_inc else ""),
            "answerFirst": intro_b,
            "networkRaw": network_raw,
            "networkFlags": {
                "hasIepl": has_iepl,
                "hasIplc": has_iplc,
                "hasBgp": has_bgp,
                "hasVless": has_vless,
                "hasNativeIpInNetworkField": has_native_ip_in_net,
                "hasResidentialInNetworkField": has_residential_in_net,
                "lineGroup": line_group,
            },
            "protocols": protocols,
            "ipClaimsInNetwork": ip_claims_net,
            "ipClaimsAll": ip_claims_all,
            "clientSummary": client_raw,
            "regionsMentioned": regions_mentioned,
            "paymentMethods": pay_methods,
            "coupon": coupon,
            "offerSummary": offer_raw,
            "affiliateUrl": primary_url,
            "affiliateStatus": "user_supplied_pending_live_check" if primary_url else "missing",
            "availabilityRaw": avail_raw,
            "limitsRaw": facts.get("limits", {}).get("value", ""),
            "scenarioRaw": facts.get("scenario", {}).get("value", ""),
            "compareRaw": facts.get("compare", {}).get("value", ""),
            "planCount": len(brand_plans),
            "hasHistoricalPerfText": len(brand_perf) >= 5,
            "historicalPerfDate": perf_date,
            "historicalPerfRecords": brand_perf,
            "hasSpeedtestScreenshot": brand_name in SPEEDTEST_FILE_MAP,
            "speedtestScreenshotFile": f"/images/evidence/speedtest/{SPEEDTEST_FILE_MAP[brand_name]}" if brand_name in SPEEDTEST_FILE_MAP else None,
            "faqs": faqs,
            "candidateKeywords": keywords,
            "facts": facts,
            "sourceFile": path.name,
            "sourceLineRange": f"L{start_i+1}-L{end_i}",
            "evidenceStatus": "user_supplied",
            "reviewStatus": "pending_human_review",
            "updatedAt": "2026-12-20",
        }
        brands.append(brand_obj)

    return brands, plans, performance_records


def parse_clients_file(path: Path) -> List[Dict[str, Any]]:
    text = path.read_text(encoding="utf-8")
    sections = re.split(r"={10,}\n+(04\.\d{2}｜[^\n]+)\n+={10,}", text)
    clients = []
    for i in range(1, len(sections), 2):
        header = sections[i].strip()
        body = sections[i + 1]
        m = re.match(r"04\.(\d{2})｜(.+)", header)
        num = int(m.group(1)) if m else len(clients) + 1
        name = m.group(2).strip() if m else header

        def get_field(label: str) -> str:
            mf = re.search(rf"^{re.escape(label)}[：:]\s*(.+)$", body, re.M)
            return mf.group(1).strip() if mf else ""

        cid = get_field("客户端ID") or f"client-{num:02d}"
        platforms_raw = get_field("平台范围")
        platforms = []
        for p in ["Windows", "macOS", "Android", "iOS", "Linux", "OpenWrt"]:
            if p.lower() in platforms_raw.lower():
                platforms.append(p)
        official_url = get_field("官方项目/产品入口")
        features = get_field("功能事实与更新")
        focus = get_field("独立研究方向")
        intro = get_field("Answer-First介绍")
        protocols = parse_protocols(features + " " + focus + " " + intro)

        clients.append({
            "id": cid,
            "order": num,
            "name": name,
            "platformsRaw": platforms_raw,
            "platforms": platforms,
            "officialUrl": official_url if official_url.startswith("http") else None,
            "features": features,
            "researchFocus": focus,
            "answerFirst": intro,
            "protocolsMentioned": protocols,
            "sourceFile": path.name,
            "evidenceStatus": "user_supplied",
            "checkedDate": "2026-12-09",
        })
    return clients


def parse_ai_tools_file(path: Path) -> List[Dict[str, Any]]:
    text = path.read_text(encoding="utf-8")
    parts = re.split(r"=====\s*(AI-\d{3})｜([^\n=]+?)\s*=====", text)
    tools = []
    for i in range(1, len(parts), 3):
        tid, name, body = parts[i].strip(), parts[i + 1].strip(), parts[i + 2]

        def gf(label: str) -> str:
            m = re.search(rf"^{re.escape(label)}[：:]\s*(.+)$", body, re.M)
            return m.group(1).strip() if m else ""

        url = gf("入口")
        tools.append({
            "id": tid,
            "entityId": gf("实体ID") or tid.lower(),
            "name": name,
            "category": gf("分类"),
            "provider": gf("提供方"),
            "officialUrl": url if url.startswith("http") else None,
            "statusText": gf("状态"),
            "summary": gf("Description"),
            "canonicalSuggestion": gf("规范URL建议"),
            "isHistorical": "历史" in name or "历史" in gf("状态"),
            "sourceFile": path.name,
            "checkedDate": "2026-12-09",
        })
    return tools


def parse_free_resources_file(path: Path) -> List[Dict[str, Any]]:
    text = path.read_text(encoding="utf-8")
    parts = re.split(r"^###\s*(FR-\d{3})｜(.+)$", text, flags=re.M)
    resources = []
    for i in range(1, len(parts), 3):
        fid, name, body = parts[i].strip(), parts[i + 1].strip(), parts[i + 2]

        def gf(label: str) -> str:
            m = re.search(rf"^(?:-\s*\*\*)?{re.escape(label)}(?:\*\*)?[：:]\s*(.+)$", body, re.M)
            return m.group(1).strip() if m else ""

        url_m = re.search(r"https?://[^\s；;)`]+", gf("入口") or gf("官方入口") or body[:500])
        cat_m = re.search(r"分类[：:]\s*([^\n｜]+)", body)
        desc_m = re.search(r"(?:简介|核心定位|说明|Description)[：:]\s*([^\n]+)", body)
        resources.append({
            "id": fid,
            "name": name,
            "category": cat_m.group(1).strip() if cat_m else "免费资源",
            "officialUrl": url_m.group(0) if url_m else None,
            "summary": desc_m.group(1).strip() if desc_m else name,
            "sourceFile": path.name,
            "checkedDate": "2026-12-09",
        })
    return resources


def parse_short_drama_file(path: Path) -> List[Dict[str, Any]]:
    text = path.read_text(encoding="utf-8")
    parts = re.split(r"={20,}\n+(?:SD-\d+|(\d{2})[\.、])\s*[｜|]?\s*([^\n]+)\n+={20,}", text)
    items = []
    # Fallback regex matching actual headers in short drama file
    matches = list(re.finditer(r"={20,}\n+([^\n]+)\n+={20,}\n([\s\S]*?)(?=\n={20,}|\Z)", text))
    for m in matches:
        head = m.group(1).strip()
        body = m.group(2)
        if not any(k in head for k in ("SD-", "｜", "·")):
            continue
        if re.search(r"(工作流|附录|版权|FAQ|总索引|专题|规则|目录)", head):
            continue
        id_m = re.search(r"(SD[-_]?\d{2,3}|\d{2}\.\d{2})", head)
        name = re.sub(r"^(?:SD[-_]?\d{2,3}|\d{2}\.\d{2})\s*[｜|·]\s*", "", head).strip()

        def gf(label: str) -> str:
            mf = re.search(rf"^{re.escape(label)}[：:]\s*(.+)$", body, re.M)
            return mf.group(1).strip() if mf else ""

        url = gf("官方入口") or gf("入口")
        url_clean = re.search(r"https?://[^\s；;)`]+", url)
        items.append({
            "id": id_m.group(1) if id_m else f"SD-{len(items)+1:02d}",
            "existingEntityId": gf("已有实体ID") or gf("复用实体ID") or None,
            "name": name,
            "category": gf("分类") or gf("工具分类") or "短剧工具",
            "provider": gf("提供方") or None,
            "officialUrl": url_clean.group(0) if url_clean else None,
            "sourceStatus": gf("来源状态") or gf("状态") or "候选",
            "summary": gf("定位") or gf("功能") or gf("Answer-First") or name,
            "sourceFile": path.name,
            "checkedDate": "2026-12-11",
        })
    return items[:40] if len(items) > 40 else items


def compute_network_stats(brands: List[Dict[str, Any]]) -> Dict[str, Any]:
    def agg(subset: List[Dict[str, Any]]) -> Dict[str, Any]:
        iepl = [b["id"] for b in subset if b["networkFlags"]["hasIepl"]]
        iplc = [b["id"] for b in subset if b["networkFlags"]["hasIplc"]]
        bgp = [b["id"] for b in subset if b["networkFlags"]["hasBgp"]]
        both = [b["id"] for b in subset if b["networkFlags"]["hasIepl"] and b["networkFlags"]["hasIplc"]]
        either = [b["id"] for b in subset if b["networkFlags"]["hasIepl"] or b["networkFlags"]["hasIplc"]]
        vless = [b["id"] for b in subset if b["networkFlags"]["hasVless"]]
        native_ip = [b["id"] for b in subset if b["networkFlags"]["hasNativeIpInNetworkField"]]
        residential = [b["id"] for b in subset if b["networkFlags"]["hasResidentialInNetworkField"]]

        groups = {
            "iepl_only": {"total": 0, "withHistoricalPerf": 0, "brandIds": [], "perfBrandIds": []},
            "iplc_only": {"total": 0, "withHistoricalPerf": 0, "brandIds": [], "perfBrandIds": []},
            "both_iepl_iplc": {"total": 0, "withHistoricalPerf": 0, "brandIds": [], "perfBrandIds": []},
            "neither": {"total": 0, "withHistoricalPerf": 0, "brandIds": [], "perfBrandIds": []},
        }
        for b in subset:
            g = b["networkFlags"]["lineGroup"]
            groups[g]["total"] += 1
            groups[g]["brandIds"].append(b["id"])
            if b["hasHistoricalPerfText"]:
                groups[g]["withHistoricalPerf"] += 1
                groups[g]["perfBrandIds"].append(b["id"])

        return {
            "denominator": len(subset),
            "ieplCount": len(iepl),
            "ieplBrandIds": iepl,
            "iplcCount": len(iplc),
            "iplcBrandIds": iplc,
            "bgpCount": len(bgp),
            "bgpBrandIds": bgp,
            "bothIeplAndIplcCount": len(both),
            "bothIeplAndIplcBrandIds": both,
            "atLeastOneIeplOrIplcCount": len(either),
            "atLeastOneIeplOrIplcBrandIds": either,
            "vlessCount": len(vless),
            "vlessBrandIds": vless,
            "nativeIpInNetworkFieldCount": len(native_ip),
            "nativeIpBrandIds": native_ip,
            "residentialInNetworkFieldCount": len(residential),
            "residentialBrandIds": residential,
            "historicalPerfTotalBrands": sum(1 for b in subset if b["hasHistoricalPerfText"]),
            "crossTab": groups,
        }

    all_34 = agg(brands)
    active_30 = agg([b for b in brands if not b["isHistorical"]])

    return {
        "schemaVersion": "1.0",
        "generatedAt": "2026-12-20",
        "sourceField": "brands[].networkRaw (母档案 Section C network 事实字段文字提及统计)",
        "excludedHistoricalSlugs": sorted(HISTORICAL_BRAND_SLUGS),
        "methodology": "对指定 network 事实字段执行大小写不敏感文本标准化及子串匹配；交集剔除重复 brandId；不将文字提及解释为实际线路验证或性能结论。",
        "limitations": [
            "仅反映 34 家品牌档案中 network 事实字段的文字提及次数，不代表实际专线验证数量。",
            "不能将 IEPL(21) 与 IPLC(8) 直接相加为 29 家不同品牌，因为光速云与全球云同时提及两者。",
            "历史五地区文字记录缺少线路归属证据，不得把测试数值归因于 IEPL 或 IPLC。",
        ],
        "allBrands": all_34,
        "excludingHistorical": active_30,
    }


def build_regions_db(brands: List[Dict[str, Any]], perf_records: List[Dict[str, Any]]) -> List[Dict[str, Any]]:
    regions_out = []
    priority_order = ["hong-kong", "taiwan", "japan", "singapore", "united-states", "malaysia", "united-kingdom", "france", "germany", "turkey", "thailand", "brazil"]
    for cname, meta in REGION_META.items():
        rid = meta["id"]
        mentioning = []
        quantified = []
        unquantified = []
        for b in brands:
            rm = next((r for r in b["regionsMentioned"] if r["regionId"] == rid), None)
            if rm:
                entry = {
                    "brandId": b["id"],
                    "brandName": b["name"],
                    "quantity": rm["quantity"],
                    "quantityStatus": rm["quantityStatus"],
                    "isHistorical": b["isHistorical"],
                    "lineGroup": b["networkFlags"]["lineGroup"],
                    "networkRaw": b["networkRaw"],
                    "evidenceStatus": "vendor_reported",
                    "hasHistoricalPerf": any(p["brandId"] == b["id"] and p["regionId"] == rid for p in perf_records),
                }
                mentioning.append(entry)
                if rm["quantity"] is not None:
                    quantified.append(entry)
                else:
                    unquantified.append(entry)

        r_perfs = [p for p in perf_records if p["regionId"] == rid]
        if not mentioning and not r_perfs:
            continue
        regions_out.append({
            "id": rid,
            "slug": meta["slug"],
            "name": cname,
            "englishName": meta["en"],
            "code": meta["code"],
            "area": meta["area"],
            "aliases": meta["aliases"],
            "isPrimaryPage": rid in priority_order,
            "mentioningBrandCount": len(mentioning),
            "quantifiedBrandCount": len(quantified),
            "unquantifiedBrandCount": len(unquantified),
            "historicalPerfCount": len(r_perfs),
            "brands": mentioning,
            "historicalPerfRecords": r_perfs,
            "independentVerificationStatus": "not_verified",
            "sourceNote": "节点地区名称来源于品牌资料及历史文字记录，不能直接等同于物理服务器位置或出口IP归属地。",
            "updatedAt": "2026-12-20",
        })

    regions_out.sort(key=lambda r: (priority_order.index(r["id"]) if r["id"] in priority_order else 99, -r["mentioningBrandCount"]))
    return regions_out


def build_guangsuyun_supplement(source_dir: Path) -> Dict[str, Any]:
    gsy_file = find_source_file(source_dir, "主推光速云品牌信息")
    raw_text = gsy_file.read_text(encoding="utf-8") if gsy_file else ""
    quantified = [
        {"regionId": "hong-kong", "name": "香港", "quantity": 20},
        {"regionId": "taiwan", "name": "台湾", "quantity": 5},
        {"regionId": "japan", "name": "日本", "quantity": 10},
        {"regionId": "singapore", "name": "新加坡", "quantity": 10},
        {"regionId": "united-states", "name": "美国", "quantity": 10},
        {"regionId": "malaysia", "name": "马来西亚", "quantity": 2},
    ]
    unquantified = [
        {"regionId": "united-kingdom", "name": "英国", "quantity": None},
        {"regionId": "france", "name": "法国", "quantity": None},
        {"regionId": "germany", "name": "德国", "quantity": None},
        {"regionId": "turkey", "name": "土耳其", "quantity": None},
        {"regionId": "thailand", "name": "泰国", "quantity": None},
        {"regionId": "brazil", "name": "巴西", "quantity": None},
    ]
    q_sum = sum(x["quantity"] for x in quantified)
    return {
        "brandId": "guangsuyun",
        "brandName": "光速云",
        "foundedYear": 2020,
        "couponCode": "AMM",
        "couponNote": "资料标注新人优惠券；具体折扣、适用范围、活动期限及能否叠加待核实。",
        "affiliateUrl": "https://sahude.gsyvipaff.com/#/?code=keqgvT5Y",
        "paymentMethods": ["支付宝", "微信", "USDT"],
        "sharedCoverageDeclaration": {
            "id": "gsy-shared-coverage-v1",
            "note": "专项资料在 4 档套餐中重复列出同一份地区覆盖描述，本站按共享声明关联，禁止将相同列表重复累加（如 57 × 4 = 228）。",
            "quantifiedRegions": quantified,
            "quantifiedSum": q_sum,
            "quantifiedSumDisclaimer": "57 为资料中明确给出数量的 6 个地区合计，不是完整节点总数，也不代表当前在线节点数量。",
            "unquantifiedRegions": unquantified,
            "referencedByPlans": ["致敬斯诺克147永久套餐", "轻量版", "极速版", "定制版"],
            "evidenceStatus": "vendor_reported",
        },
        "supplementalPlans": [
            {
                "id": "guangsuyun-supp-lite",
                "name": "轻量版",
                "price": 99,
                "currency": "CNY",
                "billingCycle": "yearly",
                "billingLabel": "年付",
                "actualPayment": 99,
                "monthlyEquivalent": 8.25,
                "trafficGb": 69,
                "trafficScope": "monthly_reset",
                "trafficLabel": "69GB/月",
                "lineDescription": "资料描述：原生稳定节点",
                "ipAttributeScope": "普通套餐未标注独享IP或住宅IP，不得自动赋予专属原生IP属性",
                "devicePolicy": "不限设备（品牌资料描述，同时在线限制待核实）",
                "discountPolicy": "资料标注：不打折",
                "sharedCoverageRef": "gsy-shared-coverage-v1",
            },
            {
                "id": "guangsuyun-supp-speed",
                "name": "极速版",
                "price": 25,
                "currency": "CNY",
                "billingCycle": "monthly",
                "billingLabel": "月付",
                "actualPayment": 25,
                "monthlyEquivalent": 25.0,
                "trafficGb": 168,
                "trafficScope": "monthly_reset",
                "trafficLabel": "168GB/月",
                "lineDescription": "资料描述：全球IPLC，全节点×1倍率，单节点最高2.5Gbps标称规格",
                "ipAttributeScope": "普通套餐未标注独享IP或住宅IP",
                "devicePolicy": "不限设备（品牌资料描述）",
                "discountPolicy": "半年9折 / 年付8折 / 两年75折 / 三年7折（实际适用性待核实）",
                "sharedCoverageRef": "gsy-shared-coverage-v1",
            },
            {
                "id": "guangsuyun-supp-147",
                "name": "致敬斯诺克147永久套餐",
                "price": 147,
                "currency": "CNY",
                "billingCycle": "one-time",
                "billingLabel": "一次性",
                "actualPayment": 147,
                "monthlyEquivalent": None,
                "trafficGb": 247,
                "trafficScope": "total_onetime",
                "trafficLabel": "247GB总量（非每月重置）",
                "lineDescription": "资料描述：原生稳定节点、单节点最高2.5Gbps",
                "ipAttributeScope": "普通一次性套餐未标注独享IP或住宅IP；名称含“永久版”不构成服务永久存在承诺",
                "devicePolicy": "不限设备（品牌资料描述）",
                "discountPolicy": "资料标注：不打折",
                "sharedCoverageRef": "gsy-shared-coverage-v1",
            },
            {
                "id": "guangsuyun-supp-custom",
                "name": "定制版",
                "price": 680,
                "currency": "CNY",
                "billingCycle": "monthly",
                "billingLabel": "月付",
                "actualPayment": 680,
                "monthlyEquivalent": 680.0,
                "trafficGb": 500,
                "trafficScope": "monthly_reset",
                "trafficLabel": "500GB/月",
                "lineDescription": "资料描述：按需独立部署，全IPLC专线接入，单节点最高2.5Gbps标称规格",
                "ipAttributeScope": "资料注明“为每位用户分配专属原生IP与独立带宽，根据业务场景单独开通与部署”；仅适用于该定制业务，需线下确认交付条件与是否固定IP",
                "devicePolicy": "不限客户端数量（品牌资料描述）",
                "discountPolicy": "半年9折 / 年付8折 / 两年75折 / 三年7折（实际适用性待核实）",
                "sharedCoverageRef": "gsy-shared-coverage-v1",
            },
        ],
        "archiveVersionDiffs": [
            {
                "topic": "套餐档位数量差异",
                "motherArchive": "母档案记录 7 档套餐（极速版25元、流光版34元、量子版68元、无界版138元、定制套餐680元、轻量版99元/年、147元一次性247GB）。",
                "supplementFile": "专项资料重点展开 4 档套餐（致敬斯诺克147、轻量版、极速版、定制版），未重复展开流光版、量子版、无界版。",
                "resolution": "完整保留全部 7 条原始价格记录，并在版本差异中标注待重新核实当前在售状态。",
            },
            {
                "topic": "线路与协议描述差异",
                "motherArchive": "母档案列 IEPL、企业级内网专线、部分套餐 IPLC、VLESS，以及香港/新加坡 Gomami、美国 DMIT、台湾/日本 NEBURST 资料描述。",
                "supplementFile": "专项资料注明极速版/定制版为 IPLC 架构，轻量版/147套餐为“原生稳定节点”，未逐档标明 VLESS。",
                "resolution": "按具体套餐区分线路描述，不将极速版/定制版 IPLC 属性自动延伸至所有档位。",
            },
            {
                "topic": "节点数量与截图对比",
                "motherArchive": "资料列举香港20、台湾5、日本10、新加坡10、美国10、马来西亚2（合计57），另有英国、法国、德国、土耳其、泰国、巴西未给出数量。",
                "supplementFile": "用户提供的第三方 MiaoKo 历史截图（62节点版本）中出现“商宽/机房IP”标签与 ASN 字段，另含70节点 VLESS/AnyTLS 版本截图。",
                "resolution": "将截图归档为 user_supplied 证据；指出营销称呼“原生稳定节点”与截图“商宽/机房IP”标签存在语境差异，需用户自行核实具体业务要求。",
            },
        ],
        "sourceFile": gsy_file.name if gsy_file else None,
        "sourceLines": len(raw_text.splitlines()) if raw_text else 0,
    }


def copy_evidence_assets(speedtest_dir: Optional[Path], gsy_dir: Optional[Path]) -> Dict[str, Any]:
    speedtest_out = PUBLIC_EVIDENCE_DIR / "speedtest"
    gsy_out = PUBLIC_EVIDENCE_DIR / "guangsuyun"
    speedtest_out.mkdir(parents=True, exist_ok=True)
    gsy_out.mkdir(parents=True, exist_ok=True)

    speedtest_assets = []
    if speedtest_dir and speedtest_dir.exists():
        manifest_path = speedtest_dir / "speedtest-manifest.json"
        if manifest_path.exists():
            manifest = json.loads(manifest_path.read_text(encoding="utf-8"))
            for asset in manifest.get("assets", []):
                brand_name = asset["brand"]
                src_file = speedtest_dir / asset["file"]
                dst_name = SPEEDTEST_FILE_MAP.get(brand_name)
                if src_file.exists() and dst_name:
                    dst_file = speedtest_out / dst_name
                    if not dst_file.exists():
                        shutil.copy2(src_file, dst_file)
                    speedtest_assets.append({
                        "id": f"ev-st-{BRAND_NAME_TO_SLUG.get(brand_name, dst_name.split('-')[0])}",
                        "brandName": brand_name,
                        "brandId": BRAND_NAME_TO_SLUG.get(brand_name),
                        "originalFilename": asset["file"],
                        "publicPath": f"/images/evidence/speedtest/{dst_name}",
                        "sha256": sha256_file(src_file),
                        "sizeBytes": src_file.stat().st_size,
                        "width": 1122,
                        "height": 1402,
                        "testedAt": asset.get("testedAt"),
                        "protocolDisplayed": asset.get("protocolDisplayed"),
                        "toolFamily": asset.get("toolFamily"),
                        "dateConfidence": asset.get("dateConfidence"),
                        "reviewNote": asset.get("reviewNote"),
                        "evidenceType": "user_supplied_speedtest_screenshot",
                        "verificationStatus": "review_required",
                    })

    gsy_meta = [
        ("photo_2026-08-19_12-13-01.jpg", "gsy-miaoko-dx-62.jpg", "62节点 Shadowsocks 测速与解锁截图（标注：长沙电信 2Gbps，6线程）", "2026-08-19", 800, 795, "Shadowsocks", "62/62", "SC-2.3.1 (A-长沙电信@2Gbps)", "IPType显示为“商宽/机房IP”"),
        ("photo_2026-08-19_12-13-50.jpg", "gsy-miaoko-yd-62.jpg", "62节点 Shadowsocks 测速与解锁截图（标注：广西移动 2Gbps，6线程）", "2026-08-19", 800, 795, "Shadowsocks", "62/62", "SC-2.3.1 (A-广西移动@2Gbps)", "IPType显示为“商宽/机房IP”"),
        ("photo_2026-08-19_12-13-58.jpg", "gsy-miaoko-lt-62.jpg", "62节点 Shadowsocks 测速与解锁截图（标注：河北联通 2Gbps，6线程）", "2026-08-19", 800, 795, "Shadowsocks", "62/62", "SC-2.3.1 (河北联通@2Gbps)", "IPType显示为“商宽/机房IP”"),
        ("photo_2026-08-19_12-18-40.jpg", "gsy-miaoko-unlock-70.jpg", "70节点 VLESS/AnyTLS 流媒体与AI解锁截图（标注：珠海联通 9Gbps单线程）", "2026-08-19", 800, 1000, "VLESS / AnyTLS", "70/70", "珠海联通 9Gbps单线程", "记录多地区YouTube/Netflix/OpenAI等状态，含“送中”“失败”“N/A”原始结果"),
        ("photo_2026-08-19_12-20-10.jpg", "gsy-miaoko-speed-70.jpg", "70节点 VLESS 订阅速度截图（标注：珠海联通 9Gbps单线程）", "2026-08-19", 800, 1500, "VLESS", "70/70", "珠海联通 9Gbps单线程", "仅反映截图当时环境与订阅，不代表长期表现或特定专线"),
    ]
    gsy_assets = []
    has_pil = True
    try:
        from PIL import Image
    except ImportError:
        has_pil = False

    if gsy_dir and gsy_dir.exists():
        for orig, dst, title, date_str, w_fb, h_fb, proto, nodes, env, note in gsy_meta:
            src_file = gsy_dir / orig
            if src_file.exists():
                dst_file = gsy_out / dst
                if not dst_file.exists():
                    shutil.copy2(src_file, dst_file)
                w, h = w_fb, h_fb
                if has_pil:
                    try:
                        with Image.open(src_file) as im:
                            w, h = im.size
                    except Exception:
                        pass
                gsy_assets.append({
                    "id": f"ev-gsy-{dst.split('.')[0]}",
                    "brandId": "guangsuyun",
                    "brandName": "光速云",
                    "title": title,
                    "originalFilename": orig,
                    "publicPath": f"/images/evidence/guangsuyun/{dst}",
                    "sha256": sha256_file(src_file),
                    "sizeBytes": src_file.stat().st_size,
                    "width": w,
                    "height": h,
                    "observedDate": date_str,
                    "protocolDisplayed": proto,
                    "nodeCountDisplayed": nodes,
                    "environmentDisplayed": env,
                    "note": note,
                    "evidenceType": "user_supplied_miaoko_screenshot",
                    "verificationStatus": "review_required",
                })

    return {
        "schemaVersion": "1.0",
        "generatedAt": "2026-12-20",
        "speedtestBatch": {
            "batchId": "speedtest-2026-08-11-cst",
            "measurementDate": "2026-08-11",
            "timezone": "Asia/Shanghai",
            "count": len(speedtest_assets),
            "commonLimitations": [
                "单日快照，不同品牌测试时间不同（覆盖凌晨、白天、晚间），不能直接作为横向排行榜。",
                "未包含机器可读原始数值文件，不通过 OCR 或目测生成精确跨品牌平均值。",
                "不测试 AI 或流媒体解锁能力，不能证明 IEPL/IPLC 专线属性或长期稳定性。",
                "包含 0B、异常高延迟与 UDP Unknown 等原始结果，均保留不删改。",
            ],
            "assets": speedtest_assets,
        },
        "guangsuyunMiaoKo": {
            "count": len(gsy_assets),
            "note": "以下 5 张图片由用户提供，文件修改日期标注为 2026-08-19，界面显示 MiaoKo 工具。属于用户提供资料（user_supplied），未经过本站复测。不得推断长期可用性或将“原生稳定节点”宣传直接等同于住宅IP。",
            "assets": gsy_assets,
        },
    }


def write_json(filename: str, data: Any) -> None:
    DATA_DIR.mkdir(parents=True, exist_ok=True)
    out = DATA_DIR / filename
    out.write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--source-dir", default="private-sources/brands")
    ap.add_argument("--speedtest-dir", default="private-sources/speedtest")
    ap.add_argument("--gsy-evidence-dir", default="private-sources/gsy-evidence")
    args = ap.parse_args()

    source_dir = Path(args.source_dir)
    if not source_dir.exists():
        raise SystemExit(f"Source directory not found: {source_dir}")

    # Build source manifest (hashes + line counts, relative names only)
    source_manifest = []
    for p in sorted(source_dir.iterdir()):
        if p.is_file() and p.suffix.lower() == ".txt":
            raw = p.read_bytes()
            source_manifest.append({
                "filename": p.name,
                "sizeBytes": len(raw),
                "lineCount": raw.count(b"\n") + 1,
                "sha256": hashlib.sha256(raw).hexdigest(),
                "role": "source_material",
                "importedAt": "2026-12-20",
            })

    brands_file = find_source_file(source_dir, "推广机场品牌清单")
    clients_file = find_source_file(source_dir, "客户端大全")
    ai_file = find_source_file(source_dir, "通用AI工具大全")
    fr_file = find_source_file(source_dir, "免费资源分享大全")
    sd_file = find_source_file(source_dir, "短剧与AI漫剧")

    brands, plans, perf_records = parse_brands_file(brands_file)
    clients = parse_clients_file(clients_file) if clients_file else []
    ai_tools = parse_ai_tools_file(ai_file) if ai_file else []
    free_resources = parse_free_resources_file(fr_file) if fr_file else []
    short_drama = parse_short_drama_file(sd_file) if sd_file else []
    network_stats = compute_network_stats(brands)
    regions = build_regions_db(brands, perf_records)
    gsy_supp = build_guangsuyun_supplement(source_dir)

    st_dir = Path(args.speedtest_dir) if args.speedtest_dir else None
    gsy_dir = Path(args.gsy_evidence_dir) if args.gsy_evidence_dir else None
    evidence = copy_evidence_assets(st_dir, gsy_dir)

    # Price cycle distribution
    cycle_dist: Dict[str, int] = {}
    for p in plans:
        cycle_dist[p["billingCycle"]] = cycle_dist.get(p["billingCycle"], 0) + 1

    write_json("source-manifest.json", {"schemaVersion": "1.0", "importedAt": "2026-12-20", "files": source_manifest})
    write_json("brands.json", brands)
    write_json("plans.json", plans)
    write_json("performance-history.json", perf_records)
    write_json("network-stats.json", network_stats)
    write_json("regions.json", regions)
    write_json("guangsuyun-supplement.json", gsy_supp)
    write_json("clients.json", clients)
    write_json("ai-tools.json", ai_tools)
    write_json("free-resources.json", free_resources)
    write_json("short-drama-tools.json", short_drama)
    write_json("evidence-manifest.json", evidence)

    # Print verification report
    all_s = network_stats["allBrands"]
    act_s = network_stats["excludingHistorical"]
    print("=== IMPORT VERIFICATION SUMMARY ===")
    print(f"Source TXT files hashed: {len(source_manifest)}")
    print(f"Brands: {len(brands)} (commercial: {sum(1 for b in brands if b['isCommercialRecommended'])}, historical: {sum(1 for b in brands if b['isHistorical'])})")
    print(f"Plans (price rows): {len(plans)} | cycle dist: {cycle_dist}")
    print(f"Historical perf text records: {len(perf_records)} across {sum(1 for b in brands if b['hasHistoricalPerfText'])} brands")
    print(f"Keywords parsed from brands: {sum(len(b['candidateKeywords']) for b in brands)} | FAQs: {sum(len(b['faqs']) for b in brands)}")
    print(f"Regions indexed: {len(regions)}")
    print(f"Clients: {len(clients)} | AI tools: {len(ai_tools)} | Free resources: {len(free_resources)} | Short drama tools: {len(short_drama)}")
    print(f"Evidence screenshots: speedtest={evidence['speedtestBatch']['count']}, guangsuyunMiaoKo={evidence['guangsuyunMiaoKo']['count']}")
    print("--- NETWORK FIELD STATS (ALL 34) ---")
    print(f"  IEPL={all_s['ieplCount']} | IPLC={all_s['iplcCount']} | BGP={all_s['bgpCount']} | Both={all_s['bothIeplAndIplcCount']} ({all_s['bothIeplAndIplcBrandIds']}) | Either={all_s['atLeastOneIeplOrIplcCount']} | VLESS={all_s['vlessCount']}")
    print(f"  NativeIP(net)={all_s['nativeIpInNetworkFieldCount']} ({all_s['nativeIpBrandIds']}) | Residential(net)={all_s['residentialInNetworkFieldCount']} ({all_s['residentialBrandIds']})")
    print("  Cross-tab:")
    for k, v in all_s["crossTab"].items():
        print(f"    {k}: total={v['total']}, withHistoricalPerf={v['withHistoricalPerf']}")
    print("--- NETWORK FIELD STATS (EXCL. 4 HISTORICAL = 30) ---")
    print(f"  IEPL={act_s['ieplCount']} | IPLC={act_s['iplcCount']} | BGP={act_s['bgpCount']} | Either={act_s['atLeastOneIeplOrIplcCount']} | VLESS={act_s['vlessCount']}")
    print(f"--- GUANGSUYUN QUANTIFIED SUM: {gsy_supp['sharedCoverageDeclaration']['quantifiedSum']} ---")


if __name__ == "__main__":
    main()
