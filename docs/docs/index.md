---
myst:
  html_meta:
    "description": "Documentation for Tech Event Support for Plone: build a tech conference, symposium or seminar site with Plone and Volto."
    "property=og:description": "Documentation for Tech Event Support for Plone: build a tech conference, symposium or seminar site with Plone and Volto."
    "property=og:title": "Tech Event Support for Plone"
    "keywords": "Plone, Volto, tech event, conference, schedule, sponsors, documentation"
---

# Tech Event Support for Plone

Welcome to the documentation for Tech Event Support for Plone.

Tech Event Support for Plone helps you build a tech conference, symposium or seminar site.
It has two parts that work together.
The backend add-on, `collective.techevent`, adds the event, the schedule, the presenters, the venues and the sponsors to a {term}`Plone` site.
The Volto add-on, `@plone-collective/volto-techevent`, shows them to your visitors.

The documentation follows the [Diátaxis](https://diataxis.fr/) framework.
Start with the tutorial if you are new to the add-on, or go straight to the how-to guides if you already know it.

## Where to start

`````{grid} 1 1 2 2
:gutter: 3

````{grid-item-card} 🎓 Tutorials
:link: tutorials/index
:link-type: doc

Create your first tech event, step by step.

Start here if the add-on is new to you.
````

````{grid-item-card} 🛠️ How-to guides
:link: how-to-guides/index
:link-type: doc

Install the add-ons, set up the schedule, add sponsors, run several editions.

Directions toward a result.
````

````{grid-item-card} 💡 Concepts
:link: concepts/index
:link-type: doc

What a tech event site is made of, and how the backend and frontend fit together.

Understanding, away from the keyboard.
````

````{grid-item-card} 📖 Reference
:link: reference/index
:link-type: doc

Content types, behaviors, REST endpoints, settings, vocabularies, blocks and views.

Technical description of the machinery.
````
`````

## Choose a frontend

The backend add-on serves the same content to either frontend.
Pick the one that fits your project.

`````{grid} 1 1 2 2
:gutter: 3

````{grid-item-card} ⚡ Volto
:link: how-to-guides/install-the-add-on
:link-type: doc

The Volto add-on, `@plone-collective/volto-techevent`, on Volto 19, with Semantic UI and the Volto block editor.

![The schedule in Volto](_static/screenshots/volto/schedule.png)
````

````{grid-item-card} 🌅 Aurora
:link: how-to-guides/install-the-add-on
:link-type: doc

The Aurora add-on, `@plone-collective/aurora-techevent`, on Plone Aurora, with Quanta and `@plone/components`.

![The schedule in Aurora](_static/screenshots/aurora/schedule.png)
````
`````

Both frontends show the same pages, with the same data.
See {doc}`reference/components` for each component, side by side.

```{toctree}
:maxdepth: 2
:hidden: true

tutorials/index
how-to-guides/index
concepts/index
reference/index
```

```{toctree}
:caption: Appendices
:maxdepth: 2
:hidden: true

glossary
genindex
```
