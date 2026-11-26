"""ETOPO1 고도(m)를 받아 73 x 72 배열(elevation.js)로 저장합니다. 표준 라이브러리만 사용."""
import json
import time
import urllib.request

STACKS = 72   # 위도 방향 칸 수 (위도 2.5도 간격)
SLICES = 72   # 경도 방향 칸 수 (경도 5도 간격)
URL = "https://api.opentopodata.org/v1/etopo1?locations="


def grid_points():
    for i in range(STACKS + 1):          # 0 = 북극, STACKS = 남극
        lat = 90 - 180 * i / STACKS
        for j in range(SLICES):          # 0 = 경도 0도, 동쪽으로 증가
            lon = 360 * j / SLICES
            if lon > 180:
                lon -= 360
            yield lat, lon


def fetch(batch):
    query = "|".join(f"{lat},{lon}" for lat, lon in batch)
    req = urllib.request.Request(URL + query, headers={"User-Agent": "elevation-grid"})
    for attempt in range(5):
        try:
            with urllib.request.urlopen(req, timeout=30) as res:
                values = [r["elevation"] for r in json.load(res)["results"]]
            if len(values) != len(batch) or None in values:
                raise ValueError("응답에 빠진 값이 있습니다")
            return values
        except Exception as e:
            if attempt == 4:
                raise
            print("재시도:", e)
            time.sleep(3 * (attempt + 1))


def main():
    points = list(grid_points())
    values = []
    for k in range(0, len(points), 100):     # 요청당 최대 100개
        values += fetch(points[k:k + 100])
        print(f"{len(values)} / {len(points)}")
        time.sleep(1.1)                      # 초당 1회 제한

    rows = [values[i * SLICES:(i + 1) * SLICES] for i in range(STACKS + 1)]
    with open("elevation.js", "w", encoding="utf-8") as f:
        f.write("// ETOPO1 고도(m), elevation[i][j]: 위도 90-2.5*i, 동경 5*j\n")
        f.write("var elevation = [\n")
        f.write(",\n".join(json.dumps(row, separators=(",", ":")) for row in rows))
        f.write("\n];\n")
    print("elevation.js 저장 완료")


if __name__ == "__main__":
    main()