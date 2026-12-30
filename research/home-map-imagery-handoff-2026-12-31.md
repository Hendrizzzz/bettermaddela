# Home map pictures: candidate media records (2026-12-31)

Prepared by Claude Code during the redesign. **Not accepted.** The data contract says a
reviewer other than the preparer must accept a record, so these stay out of
`src/data/civic/` until the project owner, or a reviewer the owner names, checks them.
The redesign must not be merged or deployed before that, because the home page shows
these pictures.

What the reviewer checks:

- [ ] NASA's media guidelines allow this use, and the credit is enough:
      https://www.nasa.gov/nasa-brand-center/images-and-media/
- [ ] The EOX service calls layer `s2cloudless` the 2016 edition under CC BY 4.0:
      https://tiles.maps.eox.at/wms?service=WMS&request=GetCapabilities&version=1.1.1
- [ ] The four close-up files come from the scene already recorded in
      `maddela-satellite-image-2026-11-17`.
- [ ] The credits show on the map and in the `.attribution.txt` files in
      `public/assets/images/map/`.

After acceptance, add the sources to `sources.json` and the two records to `records.json`
with `status: verified`, the reviewer in `acceptedBy`, `acceptedAt`, `lastVerified` and
`nextReviewOn`. Add the four files below to `maddela-satellite-image-2026-11-17`.

## Candidate sources

```json
[
  {
    "id": "nasa-gibs-blue-marble-2026-12-31",
    "title": "NASA Global Imagery Browse Services: Blue Marble Next Generation",
    "publisher": "NASA Global Imagery Browse Services",
    "url": "https://gibs.earthdata.nasa.gov/wms/epsg4326/best/wms.cgi?SERVICE=WMS&REQUEST=GetMap&VERSION=1.1.1&LAYERS=BlueMarble_NextGeneration&STYLES=&SRS=EPSG:4326&BBOX=116,4.3,127.2,21.3&WIDTH=1680&HEIGHT=2550&FORMAT=image/jpeg",
    "documentType": "dataset",
    "effectivePeriod": "Blue Marble Next Generation mosaic, as served on retrieval",
    "retrievedAt": "2026-12-31",
    "verifiedAt": "2026-12-31",
    "verifier": "claude-redesign-2026-12-31",
    "sourceState": "active",
    "notes": "The exact map request the picture was downloaded with."
  },
  {
    "id": "nasa-media-guidelines-2026-12-31",
    "title": "Images and Media Usage Guidelines",
    "publisher": "NASA",
    "url": "https://www.nasa.gov/nasa-brand-center/images-and-media/",
    "documentType": "webpage",
    "effectivePeriod": "Terms current on retrieval",
    "retrievedAt": "2026-12-31",
    "verifiedAt": "2026-12-31",
    "verifier": "claude-redesign-2026-12-31",
    "sourceState": "active",
    "notes": "Says NASA content is generally not subject to copyright in the United States, may be used for informational purposes including web pages, and asks that NASA be acknowledged as the source."
  },
  {
    "id": "eox-s2cloudless-2016-wms",
    "title": "EOX::Maps map service: Sentinel-2 cloudless layer for 2016",
    "publisher": "EOX IT Services GmbH",
    "url": "https://tiles.maps.eox.at/wms?service=WMS&request=GetCapabilities&version=1.1.1",
    "documentType": "dataset",
    "effectivePeriod": "2016 mosaic, as served on retrieval",
    "retrievedAt": "2026-12-31",
    "verifiedAt": "2026-12-31",
    "verifier": "claude-redesign-2026-12-31",
    "sourceState": "active",
    "notes": "The service description names layer s2cloudless as the 2016 edition, released under Creative Commons Attribution 4.0 International, and gives the credit line."
  }
]
```

## Candidate records (`provisional`)

```json
[
  {
    "id": "philippines-blue-marble-home-map",
    "type": "media-item",
    "label": "Satellite picture of the Philippines",
    "data": {
      "files": [
        {
          "name": "/assets/images/map/philippines.webp",
          "sha256": "65bb34399c94fc10781a5f8df901082e2e6c6a462da401ff6a8f6718d44d363d",
          "dimensions": "1680x2550",
          "bytes": 123022
        }
      ],
      "credit": "NASA Blue Marble Next Generation",
      "license": "NASA media usage guidelines (generally not subject to copyright in the United States; credit NASA)",
      "licenseUrl": "https://www.nasa.gov/nasa-brand-center/images-and-media/",
      "modified": true,
      "changes": "Cut to the Philippines, drawn on the map used on this site and saved at 1680 by 2550 pixels.",
      "limitations": "A cloud-free mosaic, not a picture of one day. Things smaller than about 700 meters do not show."
    },
    "sourceIds": [
      "nasa-gibs-blue-marble-2026-12-31",
      "nasa-media-guidelines-2026-12-31"
    ],
    "claimSources": {
      "files": [
        "nasa-gibs-blue-marble-2026-12-31",
        "nasa-media-guidelines-2026-12-31"
      ],
      "credit": [
        "nasa-gibs-blue-marble-2026-12-31",
        "nasa-media-guidelines-2026-12-31"
      ],
      "license": [
        "nasa-gibs-blue-marble-2026-12-31",
        "nasa-media-guidelines-2026-12-31"
      ],
      "licenseUrl": [
        "nasa-gibs-blue-marble-2026-12-31",
        "nasa-media-guidelines-2026-12-31"
      ],
      "modified": [
        "nasa-gibs-blue-marble-2026-12-31",
        "nasa-media-guidelines-2026-12-31"
      ],
      "changes": [
        "nasa-gibs-blue-marble-2026-12-31",
        "nasa-media-guidelines-2026-12-31"
      ],
      "limitations": [
        "nasa-gibs-blue-marble-2026-12-31",
        "nasa-media-guidelines-2026-12-31"
      ]
    },
    "status": "provisional",
    "updateCadence": "manual",
    "owner": "BetterMaddela projects and media data steward",
    "effectiveFrom": "2026-12-31",
    "notes": "The widest background of the home map. Use does not imply that NASA endorses this site.",
    "proposedNextReviewOn": "2027-12-31"
  },
  {
    "id": "northern-luzon-s2cloudless-2016-home-map",
    "type": "media-item",
    "label": "Satellite picture of northern Luzon, 2016",
    "data": {
      "files": [
        {
          "name": "/assets/images/map/luzon-a.webp",
          "sha256": "95ecea3de2fea7f4b98f36c09261026aa034535edf94b69ed2e6eba04bcd2c71",
          "dimensions": "2000x1221",
          "bytes": 358052
        },
        {
          "name": "/assets/images/map/luzon-b.webp",
          "sha256": "595b002f098815c87ee6d2268614a31223505c6514fea8d52ebb49a46e4bc580",
          "dimensions": "2000x1221",
          "bytes": 437120
        }
      ],
      "credit": "EOxCloudless https://cloudless.eox.at by EOX IT Services GmbH (Contains modified Copernicus Sentinel data 2016)",
      "license": "CC BY 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by/4.0/",
      "modified": true,
      "changes": "Cut to northern Luzon, colours matched to the Nueva Vizcaya and Quirino picture, shown only over land, and split into two halves.",
      "limitations": "Shows 2016, so newer roads and buildings are missing."
    },
    "sourceIds": [
      "eox-s2cloudless-2016-wms"
    ],
    "claimSources": {
      "files": [
        "eox-s2cloudless-2016-wms"
      ],
      "credit": [
        "eox-s2cloudless-2016-wms"
      ],
      "license": [
        "eox-s2cloudless-2016-wms"
      ],
      "licenseUrl": [
        "eox-s2cloudless-2016-wms"
      ],
      "modified": [
        "eox-s2cloudless-2016-wms"
      ],
      "changes": [
        "eox-s2cloudless-2016-wms"
      ],
      "limitations": [
        "eox-s2cloudless-2016-wms"
      ]
    },
    "status": "provisional",
    "updateCadence": "manual",
    "owner": "BetterMaddela projects and media data steward",
    "effectiveFrom": "2026-12-31",
    "notes": "The middle background of the home map. Only the 2016 edition is free for this use; later editions have other terms.",
    "proposedNextReviewOn": "2027-12-31"
  }
]
```

## Files to add to `maddela-satellite-image-2026-11-17`

```json
[
  {
    "name": "/assets/images/map/maddela-a.webp",
    "sha256": "097a1e86976d782e8d9a782fa6fdc265554f28302615ee592f5f0ce7df8a671b",
    "dimensions": "1613x1750",
    "bytes": 618258
  },
  {
    "name": "/assets/images/map/maddela-b.webp",
    "sha256": "8d04974e4d3fb8f5091888d8c0ccbdc78464e4d5d6a779570b7281753407aa0d",
    "dimensions": "1613x1750",
    "bytes": 485836
  },
  {
    "name": "/assets/images/map/town-a.webp",
    "sha256": "62ffb30868457ae99c154e29df468d3026487619b4161b6fa41eba0cec822b2f",
    "dimensions": "2444x1257",
    "bytes": 567444
  },
  {
    "name": "/assets/images/map/town-b.webp",
    "sha256": "c226a7c5e0ae56d9b414d8fec37eb1288b931f30038ad65506045e9047185d8e",
    "dimensions": "2444x1258",
    "bytes": 601844
  }
]
```

Proposed addition to that record's `changes`: "The four close-up files for the home map were also
colour-matched to the Nueva Vizcaya and Quirino picture and split into halves."
