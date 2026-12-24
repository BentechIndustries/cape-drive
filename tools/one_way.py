"""Print the ONE_WAY table of index.html: one-way streets as lines drawn in the direction of travel.

Source: OpenStreetMap streets as published by Overture Maps (ODbL), read without a key.
Needs pyarrow and shapely. Widen BOX when the map grows, run it again and replace the table.

    python3 tools/one_way.py
"""
import json
import os
import pyarrow.compute as pc
import pyarrow.dataset as ds
import pyarrow.fs as fs
from shapely import wkb
from shapely.geometry import LineString
from shapely.ops import substring

RELEASE = "2026-12-16.0"
BOX = (18.375, -33.930, 18.425, -33.896)  # west, south, east, north
STREETS = {"motorway", "trunk", "primary", "secondary", "tertiary", "residential", "unclassified", "living_street"}

proxy = os.environ.get("HTTPS_PROXY")
ca = os.environ.get("AWS_CA_BUNDLE") or os.environ.get("SSL_CERT_FILE")
s3 = fs.S3FileSystem(anonymous=True, region="us-west-2",
                     **({"proxy_options": proxy} if proxy else {}), **({"tls_ca_file_path": ca} if ca else {}))
west, south, east, north = BOX
rows = ds.dataset(f"overturemaps-us-west-2/release/{RELEASE}/theme=transportation/type=segment/", filesystem=s3).to_table(
    columns=["class", "subtype", "access_restrictions", "geometry"],
    filter=(pc.field("bbox", "xmin") < east) & (pc.field("bbox", "xmax") > west)
    & (pc.field("bbox", "ymin") < north) & (pc.field("bbox", "ymax") > south)).to_pylist()

lines = []
for row in rows:
    if row["subtype"] != "road" or row["class"] not in STREETS:
        continue
    # game metres: east and south of 18.385 E, 33.916 S
    road = LineString([((x - 18.385) * 92400, (-33.916 - y) * 110920) for x, y in wkb.loads(row["geometry"]).coords])
    for rule in row["access_restrictions"] or []:
        when = rule["when"] or {}
        if rule["access_type"] != "denied" or not when.get("heading") or when.get("mode") or when.get("during"):
            continue
        a, b = rule["between"] or (0, 1)
        line = substring(road, a, b, normalized=True).simplify(0.8)
        points = [[round(x), round(z)] for x, z in line.coords]
        if when["heading"] == "forward":
            points.reverse()
        if line.length > 5:
            lines.append(points)
lines.sort()
print("const ONE_WAY=" + json.dumps(lines, separators=(",", ":")))
