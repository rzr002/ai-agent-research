"""Subset the SDK handwriting to common Simplified Chinese for an offline reader."""

import base64
import io
import json
import sys
from pathlib import Path

from fontTools import subset
from fontTools.ttLib import TTFont


def common_characters():
    # The first level of GB 2312 includes 3,755 common Chinese characters.
    points = set(range(0x2000, 0x2070)) | set(range(0x3000, 0x3040)) | set(range(0xFF00, 0xFFF0))
    for row in range(0xB0, 0xD8):
        for col in range(0xA1, 0xFF):
            points.update(map(ord, bytes([row, col]).decode('gb2312', errors='ignore')))
    return points


def build_fonts(directory):
    required = common_characters()
    options = subset.Options()
    options.flavor = 'woff2'
    options.name_IDs = ['*']  # Keep upstream names and copyright in all nonempty subsets.
    result = {}
    # Empty ranges receive a tiny valid font that allows browser fallback.
    empty = None
    for path in sorted(directory.glob('*.woff2')):
        font = TTFont(path, recalcTimestamp=False)
        desired = required.intersection(font.getBestCmap())
        if not desired and empty is not None:
            result[path.name] = empty
            continue
        picker = subset.Subsetter(options=options)
        picker.populate(unicodes=desired)
        picker.subset(font)
        output = io.BytesIO()
        font.save(output)
        result[path.name] = base64.b64encode(output.getvalue()).decode('ascii')
        if not desired:
            empty = result[path.name]
    return result


if __name__ == '__main__':
    print(json.dumps(build_fonts(Path(sys.argv[1]))))
