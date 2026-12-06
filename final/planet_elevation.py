"""수성, 금성, 달, 화성의 고도(m)를 129 x 128 배열(elevation_행성.js)로 저장합니다. 표준 라이브러리만 사용.

사용법:
    python planet_elevation.py                # 금성, 달, 화성 (총 약 5 MB)
    python planet_elevation.py mars moon      # 원하는 것만
    python planet_elevation.py mercury        # 수성 (원본 약 530 MB)
"""
import json
import math
import os
import shutil
import struct
import sys
import urllib.request

STACKS = 72   # 위도 방향 칸 수 (위도 1.40625도 간격)
SLICES = 72   # 경도 방향 칸 수 (경도 2.8125도 간격)
CACHE = "planet_data"

# 모든 원본: 첫 줄이 북쪽, 첫 열이 경도 0도 쪽, 동쪽으로 증가, 픽셀 중심 기준
PLANETS = {
    "mercury": {   # MESSENGER, 기준: 반지름 2439.4 km 구
        "url": "https://planetarydata.jpl.nasa.gov/img/data/messenger/MDIS/messdem_1001/"
               "DEM/GLOBAL/IMG/MSGR_DEM_USG_SC_I_V02.IMG",
        "lines": 11520, "samples": 23040, "fmt": "<h", "scale": 0.5,
        "missing": -32768, "radius": 2439400,
    },
    "venus": {     # Magellan 1도 격자(ASCII, km), 기준: 반지름 6051.0 km 구
        "url": "https://pds.nasa.gov/data/mgn-v-rss-5-gravity-l2-v1.0/mg_5201/TOPO/TOPOGRD.DAT",
        "lines": 180, "samples": 360, "fmt": "ascii", "scale": 1000,
        "missing": None, "radius": 6051000,
    },
    "moon": {      # LRO LOLA, 기준: 반지름 1737.4 km 구
        "url": "https://pds-geosciences.wustl.edu/lro/lro-l-lola-3-rdr-v1/lrolol_1xxx/"
               "data/lola_gdr/cylindrical/img/ldem_4.img",
        "lines": 720, "samples": 1440, "fmt": "<h", "scale": 0.5,
        "missing": None, "radius": 1737400,
    },
    "mars": {      # MGS MOLA, 기준: 화성 지오이드(areoid)
        "url": "https://pds-geosciences.wustl.edu/mgs/mgs-m-mola-5-megdr-l3-v1/"
               "mgsl_300x/meg004/megt90n000cb.img",
        "lines": 720, "samples": 1440, "fmt": ">h", "scale": 1,
        "missing": None, "radius": 3396000,
    },
}


def download(url):
    os.makedirs(CACHE, exist_ok=True)
    path = os.path.join(CACHE, url.rsplit("/", 1)[1])
    if not os.path.exists(path):
        print("다운로드:", url)
        req = urllib.request.Request(url, headers={"User-Agent": "elevation-grid"})
        with urllib.request.urlopen(req, timeout=60) as res, open(path + ".part", "wb") as f:
            shutil.copyfileobj(res, f, 1 << 20)
            expected = res.headers.get("Content-Length")
        if expected and os.path.getsize(path + ".part") != int(expected):
            raise IOError("다운로드가 중간에 끊겼습니다. 다시 실행하세요.")
        os.replace(path + ".part", path)
    return path


def open_grid(path, p):
    """(줄, 열) -> 원본 값(없으면 None)을 돌려주는 함수를 만듭니다."""
    lines, samples = p["lines"], p["samples"]
    if p["fmt"] == "ascii":
        with open(path, encoding="ascii") as f:
            data = [float(v) for v in f.read().split()]
        if len(data) != lines * samples:
            raise ValueError(f"{path}: 값 개수가 다릅니다 ({len(data)})")
        return lambda r, c: data[r * samples + c]

    size = os.path.getsize(path)
    if size != lines * samples * 2:
        raise ValueError(f"{path}: 파일 크기가 다릅니다 ({size} bytes)")
    f = open(path, "rb")   # 큰 파일도 필요한 위치만 읽음

    def get(r, c):
        f.seek((r * samples + c) * 2)
        v = struct.unpack(p["fmt"], f.read(2))[0]
        return None if v == p["missing"] else v

    return get


def sample(get, p, lat, lon):
    """주변 4개 픽셀을 쌍선형 보간해 고도(m)를 구합니다. lon은 0~360 동경."""
    lines, samples = p["lines"], p["samples"]
    y = (90 - lat) * lines / 180 - 0.5
    x = lon * samples / 360 - 0.5
    y = min(max(y, 0), lines - 1)          # 극지방은 가장자리 값 사용
    r0, c0 = int(math.floor(y)), int(math.floor(x))
    dy, dx = y - r0, x - c0
    total = weight = 0.0
    for r, wy in ((r0, 1 - dy), (min(r0 + 1, lines - 1), dy)):
        for c, wx in ((c0 % samples, 1 - dx), ((c0 + 1) % samples, dx)):
            v = get(r, c)
            if v is not None:
                total += v * wy * wx
                weight += wy * wx
    if weight == 0:
        return None
    return round(total / weight * p["scale"])


def convert(name):
    p = PLANETS[name]
    get = open_grid(download(p["url"]), p)
    rows, holes = [], 0
    for i in range(STACKS + 1):            # 0 = 북극, STACKS = 남극
        lat = 90 - 180 * i / STACKS
        row = [sample(get, p, lat, 360 * j / SLICES) for j in range(SLICES)]
        holes += row.count(None)
        rows.append([0 if v is None else v for v in row])

    out = f"elevation_{name}.js"
    with open(out, "w", encoding="utf-8") as f:
        f.write(f"// {name} 고도(m), [i][j]: 위도 90-{180 / STACKS}*i, 동경 {360 / SLICES}*j\n")
        f.write(f"var radius_{name} = {p['radius']}; // 기준 반지름(m)\n")
        f.write(f"var elevation_{name} = [\n")
        f.write(",\n".join(json.dumps(row, separators=(",", ":")) for row in rows))
        f.write("\n];\n")
    low, high = min(map(min, rows)), max(map(max, rows))
    print(f"{out} 저장 완료 (최저 {low} m, 최고 {high} m, 빈 값 {holes}개는 0 처리)")


def main():
    names = sys.argv[1:] or ["mercury", "venus", "moon", "mars"]
    unknown = [n for n in names if n not in PLANETS]
    if unknown:
        sys.exit(f"지원하지 않는 이름: {unknown} (가능: {', '.join(PLANETS)})")
    failed = []
    for name in names:
        try:
            convert(name)
        except Exception as e:
            print(f"{name} 실패: {e}")
            failed.append(name)
    if failed:
        sys.exit(f"실패한 항목: {', '.join(failed)}")


if __name__ == "__main__":
    main()
