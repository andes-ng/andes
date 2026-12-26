#!/usr/bin/env python3
"""Refuses an agent's tool call that names a secret file (ADR 0013).

Runs before a tool call. It reads the call from stdin and answers in the shape the agent understands:

- `{"tool_name", "tool_input"}`: exit 2 with the reason on stderr refuses, exit 0 has no opinion.
- `{"toolCall": {"name", "args"}}`: a non-zero exit lets the call through there, so both answers exit 0
  and the decision is JSON on stdout.

The names are the ones `.claude/settings.json` denies; `secrets-hook.spec.ts` fails when a rule there is
not refused here.
"""

import glob
import json
import os
import re
import sys

SECRET_NAME = re.compile(
    r"""
    \.env(\.local|\..*\.local)?
    | .*\.(pem|key|p12|jks|keystore)
    | .*secret.*\.(json|yml|yaml|properties)
    | .*credential.*\.(json|yml|yaml)
    """,
    re.VERBOSE | re.IGNORECASE,
)

# Arguments that name files. What a call writes, or searches for, is not here: a document may mention `.env`.
PATH_ARGUMENTS = ("file_path", "path", "glob", "Path", "SearchPath", "Includes")
COMMAND_ARGUMENTS = ("command", "CommandLine")

# Everything a shell, a URL or a revision (`HEAD:file`) puts between two file names.
BETWEEN_WORDS = re.compile(r"""[\s'"`;|&<>()=:,{}$]+""")


def texts(value):
    values = value if isinstance(value, list) else [value]
    return [item for item in values if isinstance(item, str)]


def is_secret(file):
    return SECRET_NAME.fullmatch(file.rstrip("/").rsplit("/", 1)[-1]) is not None


def is_property(word, folder):
    """`event.key` in a command is code, not a file: no folder in it, and nothing by that name where it runs."""
    if "/" in word or not word.lower().endswith(".key"):
        return False
    return not glob.glob(os.path.join(glob.escape(folder), word))


def secret_in(arguments, folder):
    for key in PATH_ARGUMENTS:
        for file in texts(arguments.get(key)):
            if is_secret(file):
                return file
    for key in COMMAND_ARGUMENTS:
        for command in texts(arguments.get(key)):
            for word in BETWEEN_WORDS.split(command):
                file = word.lstrip("@")
                if is_secret(file) and not is_property(file, folder):
                    return file
    return None


def main():
    try:
        payload = json.load(sys.stdin)
        wrapped = "toolCall" in payload
        arguments = payload["toolCall"]["args"] if wrapped else payload["tool_input"]
        folder = arguments.get("Cwd") or payload.get("cwd") or "."
        found = secret_in(arguments, folder)
    except (ValueError, KeyError, TypeError, AttributeError):
        print("Refused: the secrets hook could not read this call.", file=sys.stderr)
        return 2

    reason = f"Refused: {found} is a secret file and an agent does not open it (ADR 0013)."
    if wrapped:
        print(json.dumps({"decision": "deny", "reason": reason} if found else {}))
        return 0
    if found:
        print(reason, file=sys.stderr)
        return 2
    return 0


if __name__ == "__main__":
    sys.exit(main())
