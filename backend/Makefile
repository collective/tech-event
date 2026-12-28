### Defensive settings for make:
#     https://tech.davis-hansson.com/p/make/
SHELL:=bash
.ONESHELL:
.SHELLFLAGS:=-xeu -o pipefail -O inherit_errexit -c
.SILENT:
.DELETE_ON_ERROR:
MAKEFLAGS+=--warn-undefined-variables
MAKEFLAGS+=--no-builtin-rules

# We like colors
# From: https://coderwall.com/p/izxssa/colored-makefile-for-golang-projects
RED=`tput setaf 1`
GREEN=`tput setaf 2`
RESET=`tput sgr0`
YELLOW=`tput setaf 3`

# Python checks
UV?=uv

# installed?
ifeq (, $(shell which $(UV) ))
  $(error "UV=$(UV) not found in $(PATH)")
endif

# repoplone needs Python 3.11 or later, and calls uv itself. Drop UV_PYTHON,
# the version under test in CI, so it decides neither the Python that runs
# repoplone nor the environment its uv looks for.
REPOSITORY_SETTINGS := $(shell env -u UV_PYTHON uvx --prerelease=allow --python 3.12 --from "repoplone>=2.0.0a5" repoplone settings dump)
IMAGE_NAME_PREFIX := $(shell echo '$(REPOSITORY_SETTINGS)' | jq -r '.container_images_prefix')
IMAGE_NAME_SEPARATOR := -
IMAGE_NAME_PREFIX_WITH_SEPARATOR := $(IMAGE_NAME_PREFIX)$(IMAGE_NAME_SEPARATOR)

IMAGE_TAG=latest
IMAGE_NAME=$(IMAGE_NAME_PREFIX_WITH_SEPARATOR)backend:$(IMAGE_TAG)

BACKEND_FOLDER=$(shell dirname $(realpath $(firstword $(MAKEFILE_LIST))))
REPOSITORY_FOLDER=$(realpath $(BACKEND_FOLDER)/..)

# The add-on this app installs and develops, in packages/
PACKAGE_NAME := collective.techevent
ADDON_FOLDER := $(REPOSITORY_FOLDER)/packages/collective-techevent
# One folder of example content for each site: a complete export of the site
PLONE_SITES := volto aurora
EXAMPLE_CONTENT_FOLDER := $(BACKEND_FOLDER)/src/demo/setuphandlers

# The virtual environment is at the root of the repository
VENV_FOLDER=$(REPOSITORY_FOLDER)/.venv
export VIRTUAL_ENV=$(VENV_FOLDER)
BIN_FOLDER=$(VENV_FOLDER)/bin

# Environment variables to be exported
export PYTHONWARNINGS := ignore
export DOCKER_BUILDKIT := 1
export PYTHON_VERSION := 3.13
export PLONE_VERSION := $(shell cat $(BACKEND_FOLDER)/version.txt)

ifdef CI
UV_VENV_ARGS :=
else
UV_VENV_ARGS := --python=$(PYTHON_VERSION)
endif


all: build

# Add the following 'help' target to your Makefile
# And add help text after each target name starting with '\#\#'
.PHONY: help
help: ## This help message
	@grep -E '^[a-zA-Z_-]+:.*?## .*$$' $(MAKEFILE_LIST) | sort | awk 'BEGIN {FS = ":.*?## "}; {printf "\033[36m%-30s\033[0m %s\n", $$1, $$2}'


.PHONY: debug-settings
debug-settings:  ## Debug settings
	@echo "PLONE_VERSION: $(PLONE_VERSION)"
	@echo "PACKAGE_NAME: $(PACKAGE_NAME)"
	@echo "EXAMPLE_CONTENT_FOLDER: $(EXAMPLE_CONTENT_FOLDER)"
	@echo "IMAGE_NAME_PREFIX_WITH_SEPARATOR: $(IMAGE_NAME_PREFIX_WITH_SEPARATOR)"
	@echo "IMAGE_NAME: $(IMAGE_NAME)"


constraints.txt: ## Download the Plone constraints for PLONE_VERSION
	@echo "$(GREEN)==> Download the Plone $(PLONE_VERSION) constraints$(RESET)"
	@curl -fsSL https://dist.plone.org/release/$(PLONE_VERSION)/constraints.txt -o constraints.txt

$(VENV_FOLDER): constraints.txt ## Install dependencies
	@echo "$(GREEN)==> Install environment$(RESET)"
	@if [[ -d "$(VENV_FOLDER)" ]]; then echo "$(YELLOW)==> Environment already exists at $(VENV_FOLDER)$(RESET)"; else uv venv $(UV_VENV_ARGS) $(VENV_FOLDER); fi
	@uv pip install -c constraints.txt -e "$(ADDON_FOLDER)[test]" -e $(BACKEND_FOLDER)
	@# plone-stubs is not on PyPI; install from git only on Python >= 3.12.
	@uv pip install -c constraints.txt "plone-stubs @ git+https://github.com/plone/plone-stubs.git ; python_version >= '3.12'"

.PHONY: sync
sync: $(VENV_FOLDER) ## Sync project dependencies
	@echo "$(GREEN)==> Sync project dependencies$(RESET)"
	@uv pip install -c constraints.txt -e "$(ADDON_FOLDER)[test]" -e $(BACKEND_FOLDER)

instance/etc/zope.ini instance/etc/zope.conf: instance.yaml ## Create instance configuration
	@echo "$(GREEN)==> Create instance configuration$(RESET)"
	@uvx cookiecutter -f --no-input -c 3.1.0 --config-file instance.yaml gh:plone/cookiecutter-zope-instance

.PHONY: config
config: instance/etc/zope.ini

.PHONY: install
install: $(VENV_FOLDER) config ## Install Plone and dependencies

.PHONY: clean
clean: ## Clean installation and instance
	@echo "$(RED)==> Cleaning environment and build$(RESET)"
	@rm -rf $(VENV_FOLDER) pyvenv.cfg .installed.cfg instance/etc .venv .pytest_cache .ruff_cache constraints* requirements*

.PHONY: remove-data
remove-data: ## Remove all content
	@echo "$(RED)==> Removing all content$(RESET)"
	rm -rf $(VENV_FOLDER) instance/var

.PHONY: start
start: $(VENV_FOLDER) instance/etc/zope.ini ## Start a Plone instance on localhost:8080
	@$(BIN_FOLDER)/runwsgi instance/etc/zope.ini

.PHONY: console
console: $(VENV_FOLDER) instance/etc/zope.ini ## Start a console into a Plone instance
	@$(BIN_FOLDER)/zconsole debug instance/etc/zope.conf

.PHONY: create-site
create-site: $(VENV_FOLDER) instance/etc/zope.ini ## Create a new site from scratch
	@$(BIN_FOLDER)/zconsole run instance/etc/zope.conf ./scripts/create_site.py

# Example Content
# Each site is exported into a temporary folder first. Its folder is replaced
# only when the export succeeded, so a missing site never empties a folder.
.PHONY: update-example-content
update-example-content: $(VENV_FOLDER) ## Export the example content of each site into its folder
	@for site in $(PLONE_SITES); do \
		folder=$(EXAMPLE_CONTENT_FOLDER)/$${site}; \
		tmp=$(EXAMPLE_CONTENT_FOLDER)/.$${site}-export; \
		echo "$(GREEN)==> Export example content of $${site} into $${folder} $(RESET)"; \
		rm -rf $${tmp}; mkdir -p $${tmp}; \
		if $(BIN_FOLDER)/plone-exporter instance/etc/zope.conf $${site} $${tmp} && \
			$(BIN_FOLDER)/python $(BACKEND_FOLDER)/scripts/check_example_content.py $${tmp} $${site}; then \
			rm -rf $${folder}; mv $${tmp} $${folder}; \
		else \
			rm -rf $${tmp}; exit 1; \
		fi; \
	done

# QA
.PHONY: lint
lint: ## Check and fix code base according to Plone standards
	@echo "$(GREEN)==> Lint codebase$(RESET)"
	@cd $(ADDON_FOLDER) && uvx ruff@latest check --fix --config pyproject.toml
	@cd $(ADDON_FOLDER) && uvx pyroma@latest -d .
	@cd $(ADDON_FOLDER) && uvx check-python-versions@latest .
	@cd $(ADDON_FOLDER) && uvx zpretty@latest --check src
	@cd $(BACKEND_FOLDER) && uvx ruff@latest check --config $(ADDON_FOLDER)/pyproject.toml src/demo

.PHONY: format
format: ## Check and fix code base according to Plone standards
	@echo "$(GREEN)==> Format codebase$(RESET)"
	@cd $(ADDON_FOLDER) && uvx ruff@latest check --select I --fix --config pyproject.toml
	@cd $(ADDON_FOLDER) && uvx ruff@latest format --config pyproject.toml
	@cd $(ADDON_FOLDER) && uvx zpretty@latest -i src

.PHONY: check-pragmas
check-pragmas: ## Every coverage pragma carries a reason on the same line
	@echo "$(GREEN)==> Check coverage pragmas$(RESET)"
	@cd $(ADDON_FOLDER) && $(BIN_FOLDER)/python scripts/check_pragmas.py

.PHONY: typecheck
typecheck: $(VENV_FOLDER) ## Check type annotations with mypy
	@echo "$(GREEN)==> Type check$(RESET)"
	@cd $(ADDON_FOLDER) && $(BIN_FOLDER)/mypy --config-file pyproject.toml

# i18n
.PHONY: i18n
i18n: $(VENV_FOLDER) ## Update locales
	@echo "$(GREEN)==> Updating locales$(RESET)"
	@$(BIN_FOLDER)/python -m $(PACKAGE_NAME).locales

# Tests
.PHONY: test
test: $(VENV_FOLDER) ## run tests
	@cd $(ADDON_FOLDER) && $(BIN_FOLDER)/pytest

.PHONY: test-coverage
test-coverage: $(VENV_FOLDER) ## run tests with coverage
	@cd $(ADDON_FOLDER) && $(BIN_FOLDER)/pytest --cov=$(PACKAGE_NAME) --cov-report term-missing

# Build Docker images: the build context is the repository, the add-on lives in packages/
.PHONY: build-image
build-image:  ## Build Docker Images
	@docker build $(REPOSITORY_FOLDER) -t $(IMAGE_NAME) -f $(BACKEND_FOLDER)/Dockerfile --build-arg PLONE_VERSION=$(PLONE_VERSION)

# Acceptance tests
.PHONY: acceptance-backend-start
# The demo profile of the site: volto (the default), or aurora for the Aurora app
DEMO_PROFILE ?= volto

acceptance-backend-start: ## Start backend acceptance server
	ZSERVER_HOST=0.0.0.0 ZSERVER_PORT=55001 LISTEN_PORT=55001 APPLY_PROFILES="$(PACKAGE_NAME):default,demo:$(DEMO_PROFILE)" CONFIGURE_PACKAGES="plone.restapi,plone.volto,plone.volto.cors,$(PACKAGE_NAME),demo" $(BIN_FOLDER)/robot-server plone.app.robotframework.testing.VOLTO_ROBOT_TESTING

.PHONY: acceptance-image-build
acceptance-image-build:  ## Build Docker Images
	@docker build $(REPOSITORY_FOLDER) -t $(IMAGE_NAME_PREFIX_WITH_SEPARATOR)backend-acceptance:$(IMAGE_TAG) -f $(BACKEND_FOLDER)/Dockerfile.acceptance --build-arg PLONE_VERSION=$(PLONE_VERSION)

## Add bobtemplates features (check bobtemplates.plone's documentation to get the list of available features)
add: $(VENV_FOLDER)
	@uvx plonecli add $(filter-out $@,$(MAKECMDGOALS))
