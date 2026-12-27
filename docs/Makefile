# Makefile for the Sphinx documentation (Sphinx + MyST, Diataxis).
#
# The documentation has no pyproject.toml of its own: its requirements are in
# docs/requirements.txt, installed into the root .venv, the one the backend
# uses. Run the targets from the repository root with `make docs-<target>`, or
# from this folder with `make <target>`.
.DEFAULT_GOAL = help
SHELL = bash

ROOT = $(abspath $(CURDIR)/..)
VENV = $(ROOT)/.venv
PYTHON = $(VENV)/bin/python
SPHINXBUILD = $(VENV)/bin/sphinx-build
SPHINXAUTOBUILD = $(VENV)/bin/sphinx-autobuild

SOURCEDIR = docs
BUILDDIR = _build
# Warnings are errors: the build is the check of the documentation
SPHINXOPTS ?= -W --keep-going
ALLSPHINXOPTS = -d $(BUILDDIR)/doctrees $(SPHINXOPTS) $(SOURCEDIR)
VALEFILES := $(shell find $(SOURCEDIR) -type f -name "*.md" -print)

GREEN = `tput setaf 2`
RESET = `tput sgr0`

.PHONY: help
help:  ## Show this help
	@grep -E '^[a-zA-Z_-]+:.*?## .*$$' $(MAKEFILE_LIST) | sort | awk 'BEGIN {FS = ":.*?## "}; {printf "\033[36m%-20s\033[0m %s\n", $$1, $$2}'

.PHONY: install
install:  ## Install the documentation requirements into the root .venv
	@echo "$(GREEN)==> Install the documentation requirements into $(VENV)$(RESET)"
	@test -x $(PYTHON) || uv venv $(VENV)
	uv pip install --python $(PYTHON) -r $(CURDIR)/requirements.txt

.PHONY: build
build: html  ## Build the documentation in HTML format, warnings as errors

.PHONY: html
html:  ## Build the HTML pages into _build/html
	@test -x $(SPHINXBUILD) || (echo "Run make install first." && exit 1)
	$(SPHINXBUILD) -b html $(ALLSPHINXOPTS) $(BUILDDIR)/html
	@echo "Build finished. The HTML pages are in $(BUILDDIR)/html."

.PHONY: livehtml
livehtml:  ## Rebuild the documentation on changes, with live-reload, on port 8050
	$(SPHINXAUTOBUILD) --ignore "*.swp" --port 8050 -b html $(SOURCEDIR) "$(BUILDDIR)/html" $(SPHINXOPTS)

.PHONY: linkcheck
linkcheck:  ## Check every link, in the documentation and in its pages
	$(SPHINXBUILD) -b linkcheck $(ALLSPHINXOPTS) $(BUILDDIR)/linkcheck
	@echo "Link check complete; the report is in $(BUILDDIR)/linkcheck/output.txt."

.PHONY: linkcheckbroken
linkcheckbroken: linkcheck  ## Check the links, and fail on the broken ones

.PHONY: test
test:  ## Compare the documentation with the code
	@test -x $(VENV)/bin/pytest || (echo "Run make install first." && exit 1)
	$(PYTHON) -m pytest -c /dev/null --rootdir $(CURDIR) -p no:cacheprovider tests

.PHONY: vale
vale:  ## Run the Vale style checks, when the repository has a Vale configuration
	@if [ -f .vale.ini ]; then \
		test -x $(VENV)/bin/vale || (echo "Run make install first." && exit 1); \
		$(VENV)/bin/vale sync; \
		$(VENV)/bin/vale --no-wrap $(VALEFILES); \
		echo "Vale is finished; look for any errors in the above output."; \
	else \
		echo "Vale is skipped: no .vale.ini in this folder."; \
	fi

.PHONY: clean
clean:  ## Remove the documentation build
	@rm -rf $(BUILDDIR)
