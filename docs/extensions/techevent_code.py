"""Find the names in the frontend sources that a project can use.

The script that records a release and the tests of the upgrade data share these
functions, so both read the code in the same way.
"""

import hashlib
import re


#: The files that read or set the CSS properties, tests and stories left out.
SOURCES = re.compile(
    r"^(?:frontend/)?packages/.*(?<!\.test)(?<!\.stories)\.(?:css|scss|tsx?|jsx?)$"
)

#: The files of the Volto add-on that a project can import or customize.
VOLTO = re.compile(
    r"^(?:frontend/)?packages/volto-techevent/src/(?!testing/|.*fixtures)"
    r"(.*)(?<!\.test)(?<!\.stories)\.(?:scss|tsx?|jsx?|svg)$"
)

COMMENTS = re.compile(r"/\*.*?\*/|(?<![:\"'])//[^\n]*", re.DOTALL)
#: Every property of the add-on, and the one that it set without its prefix.
PROPERTY = re.compile(r"--(?:techevent|vocabulary)-[A-Za-z0-9-]*[A-Za-z0-9]")
MIXIN = re.compile(r"@mixin\s+([\w-]+)")
SASS_VARIABLE = re.compile(r"^\s*(\$[\w-]+)\s*:", re.MULTILINE)
SELECTOR_CLASS = re.compile(r"\.([A-Za-z][\w-]*)")
STRING = re.compile(r"'([^'\n]*)'|\"([^\"\n]*)\"|`([^`]*)`")
EXPORT = re.compile(
    r"^export\s+(?:default\s+)?(?:async\s+)?"
    r"(?:const|function|class|type|interface|enum)\s+(\w+)",
    re.MULTILINE,
)
MSGID = re.compile(r"^msgid ((?:\".*\"\n)+)", re.MULTILINE)
STRING_LINE = re.compile(r"^\"(.*)\"$", re.MULTILINE)

#: The translation template of each package, by the end of its path.
TEMPLATES = {
    "volto-techevent/locales/volto.pot": "@plone-collective/volto-techevent",
    "techevent/locales/collective.techevent.pot": "collective.techevent",
}


def properties(text: str) -> set[str]:
    """Return the CSS properties in a source file, without the ones in comments.

    :param text: The content of a stylesheet or of a module.
    :returns: The names of the properties.
    """
    return set(PROPERTY.findall(COMMENTS.sub("", text)))


def mixins(text: str) -> set[str]:
    """Return the mixins that a Sass file defines.

    :param text: The content of the file.
    :returns: The names of the mixins.
    """
    return set(MIXIN.findall(COMMENTS.sub("", text)))


def sass_variables(text: str) -> set[str]:
    """Return the variables that a Sass file defines.

    :param text: The content of the file.
    :returns: The names of the variables, with their dollar sign.
    """
    return set(SASS_VARIABLE.findall(COMMENTS.sub("", text)))


def selector_classes(text: str) -> set[str]:
    """Return the classes in the selectors of a stylesheet.

    :param text: The content of the stylesheet.
    :returns: The names of the classes.
    """
    return set(SELECTOR_CLASS.findall(COMMENTS.sub("", text)))


def markup_classes(text: str) -> set[str]:
    """Return the classes that a component gives to its elements.

    :param text: The content of the component.
    :returns: The names of the classes.
    """
    found: set[str] = set()
    for match in re.finditer(r"className=", text):
        start = match.end()
        end = start + 1
        if text[start] == "{":
            depth = 1
            while depth and end < len(text):
                depth += {"{": 1, "}": -1}.get(text[end], 0)
                end += 1
        else:
            end = text.index(text[start], end) + 1
        for groups in STRING.findall(text[start:end]):
            # An expression with a space in its text adds classes, and any other
            # one completes the name around it, which is then unknown
            value = re.sub(r"\$\{[^}]*'\s[^}]*\}", " ", "".join(groups))
            value = re.sub(r"[\w-]*\$\{[^}]*\}[\w-]*", " ", value)
            found |= set(re.findall(r"(?<![\w-])[A-Za-z][\w-]*\b(?!-)", value))
    return found


def exports(text: str) -> set[str]:
    """Return the names that a module exports where it declares them.

    :param text: The content of the module.
    :returns: The names.
    """
    return set(EXPORT.findall(text))


def messages(text: str) -> set[str]:
    """Return the IDs of the messages in a translation template.

    :param text: The content of the ``.pot`` file.
    :returns: The IDs, each on one line.
    """
    found = {
        "".join(STRING_LINE.findall(block)).replace('\\"', '"')
        for block in MSGID.findall(text)
    }
    return found - {""}


def digest(text: str) -> str:
    """Return a short digest of a file, to tell whether it changed.

    :param text: The content of the file.
    :returns: The digest.
    """
    return hashlib.sha256(text.encode()).hexdigest()[:12]


def volto_names(files: dict[str, str]) -> dict[str, object]:
    """Return the names of the Volto add-on that a project can use.

    :param files: The content of each file, by its path in the repository.
    :returns: The names, by kind.
    """
    modules: dict[str, str] = {}
    exported: dict[str, list[str]] = {}
    other: dict[str, set[str]] = {
        key: set() for key in ("files", "mixins", "sass_variables", "classes")
    }
    for path, text in files.items():
        match = VOLTO.match(path)
        if not match:
            continue
        name = match[1]
        if path.endswith((".scss", ".svg")):
            other["files"].add(f"{name}{path[path.rindex('.') :]}")
            other["mixins"] |= mixins(text)
            other["sass_variables"] |= sass_variables(text)
            continue
        modules[name] = digest(text)
        exported[name] = sorted(exports(text))
        other["classes"] |= markup_classes(text)
    return {
        "modules": dict(sorted(modules.items())),
        "exports": {k: v for k, v in sorted(exported.items()) if v},
        **{key: sorted(value) for key, value in other.items()},
    }
