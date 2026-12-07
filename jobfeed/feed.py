"""Tiny job feed for freshers. Read data/jobs.json, clean it, and filter it."""
import json, re

CITY_ALIASES = {"bangalore": "Bengaluru", "gurgaon": "Gurugram", "delhi": "New Delhi", "navi mumbai": "Mumbai"}

def load(path="data/jobs.json"):
    with open(path) as f:
        return json.load(f)

def normalize_city(city):
    c = city.strip()
    return CITY_ALIASES.get(c.lower(), c.title())

def min_years(experience):
    """Smallest number of years a post accepts. 'Fresher'/'Internship' = 0."""
    e = experience.lower()
    if "fresher" in e or "intern" in e:
        return 0
    nums = re.findall(r"\d+", e)
    return min(int(n) for n in nums) if nums else None

def is_fresher(job):
    """A post is for freshers if it accepts 0 or 1 years."""
    y = min_years(job["experience"])
    return y is not None and y <= 1

def dedupe(jobs):
    """Remove the same post listed twice (same company + title + city)."""
    seen, out = set(), []
    for j in jobs:
        k = (j["company"].strip().lower(), j["title"].strip().lower(), normalize_city(j["city"]))
        if k not in seen:
            seen.add(k)
            out.append(j)
    return out

def fresher_feed(jobs):
    fresh = [j for j in jobs if is_fresher(j)]
    return [dict(j, city=normalize_city(j["city"])) for j in dedupe(fresh)]


def search(jobs, city=None, role_contains=None, fresher_only=True):
    target_city = normalize_city(city) if city and city.strip() else None
    keyword = role_contains.strip().lower() if role_contains and role_contains.strip() else None

    rows = [j for j in jobs if is_fresher(j)] if fresher_only else jobs
    results = []
    for job in dedupe(rows):
        city_name = normalize_city(job["city"])
        if target_city and city_name != target_city:
            continue
        if keyword and keyword not in job["title"].lower():
            continue
        results.append(dict(job, city=city_name))

    return sorted(results, key=lambda j: j.get("posted_on", ""), reverse=True)