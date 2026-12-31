# Insights editorial standards

What a Kipeo Digital article is for, and the bar it must clear.

## Purpose

Insights articles help a business owner, operations lead or technical buyer
make a better decision about software, websites or connected systems. They
show how Kipeo thinks; they are not advertisements. A reader who never
contacts Kipeo should still leave with something useful.

## Voice

- Plain, precise British English ("organisation", "optimise").
- Practical and calm. Explain trade-offs; avoid hype ("revolutionary",
  "game-changing", "cutting-edge").
- Second person ("your team") for guidance; "we" only for Kipeo's own practice.
- Short paragraphs (2–4 sentences). Concrete examples over abstractions.
- Define a technical term the first time it is used.

## Accuracy and honesty

- No invented statistics, studies, quotes, testimonials, client names,
  results or logos. A figure needs a cited, reputable source (`<References>`).
- Hypothetical examples are labelled as such ("For example, a purchasing team…").
- Kipeo projects are described exactly as `src/content/case-studies.ts`
  records them: SafetyOS and the CNC learning system are **in development**
  and are **not client deployments**; BushLite WiFi is systems work, not a
  client project. Use `<RelatedProject>` so status and disclosure are shown.
- No author identities, roles or credentials that the person has not
  confirmed. The default author is Kipeo Digital.
- AI-assisted drafting is fine; publication requires human review of every claim.

## Structure

- Title asks or answers a real question.
- The opening paragraph answers it directly; the rest explains.
- `##` sections a reader can scan from the table of contents.
- End with something actionable (a checklist, decision questions, next steps).
- One closing service call to action (automatic). No mid-article sales
  blocks, pop-ups or repeated CTAs.

## Categories versus services

Pick the editorial **category** by what the article is about; pick the
**primary service** by which Kipeo service a reader of this article would
most plausibly need. They often differ, and that is fine.

### Choosing a category: is Kipeo the subject or the example?

Every article gets exactly one category, chosen by the question the reader
brings. Ask: **is Kipeo Digital the subject of this article, or an example
inside it?**

- If the article's main job is to help a reader solve a problem, make a
  decision or learn a technique, it belongs in the **topic category**
  (Business Systems & Automation, Websites & E-commerce, Operational &
  Engineering Software, SEO & Digital Growth, AI & Emerging Technology or
  Integrations & Infrastructure). This holds even when the whole article is
  built around something that happened to Kipeo.
- If the article exists to tell the reader about Kipeo itself (its people,
  history, work or community), it belongs in **Studio Insights**.

First-hand experience strengthens an article in any category. It does not
make an article a studio story.

Quick signals:

| Signal | Usually means |
|---|---|
| Title addresses the reader's problem ("Why your…", "How to…", "What to check…") | Topic category |
| The reader could apply the article without caring who Kipeo is | Topic category |
| The article ends with a checklist, test or decision framework | Topic category |
| Title or opening is about Kipeo ("Building Kipeo…", "How we…", "A year of…") | Studio Insights |
| The article would make no sense without knowing who Kipeo is | Studio Insights |

Worked examples from the archive:

| Article | Category | Why |
|---|---|---|
| Building Kipeo Digital: The Story Behind Our Agency | Studio Insights | The founders' story and how the studio makes decisions; Kipeo is the subject |
| Why Your Contact Form Says “Sent” but No Email Arrives | Integrations & Infrastructure | A troubleshooting guide; our own form failure is the worked example |

### Using Kipeo's own experience in a topic article

- Open with the reader's answer, as for any guide. Introduce Kipeo's
  experience after it, and say plainly that it is our own example ("We
  learned this on Kipeo Digital's own website…").
- Keep the specifics truthful and unembellished: real tools, real errors,
  real fixes. State what the example does and does not prove.
- Give the story its own clearly labelled section (for example "Worked
  example: how we traced…"), or mark each part with "In our case…", so a
  reader can tell our account apart from the general advice.
- Write the title, headings, description and excerpt for the reader's
  problem. Don't lead with Kipeo.
- Don't use studio tags (`studio notes`, `studio stories`) on topic articles.
  They feed related-article matching and meta keywords.

### Studio Insights

Studio Insights is reserved for stories about Kipeo Digital itself:

- company stories and agency milestones
- founder experiences and team members' own accounts
- team culture, routines and life at the studio
- project journeys: how a Kipeo project or product came together, told from
  the inside (link to its Work page for scope and status)
- client engagements, published only with the client's written permission
- community initiatives, such as Kipeo Impact Build
- behind-the-scenes accounts of how the studio works and makes decisions

Include a specific moment, what the team did and what a reader can take away.
Confirm personal details, get permission before naming people or sharing
photos, and label prototypes and illustrative screens. Never invent quotes,
founder history, project results or client work.

A Studio Insights article may teach something along the way. Its subject is
still Kipeo. When a draft turns into a general guide with Kipeo as the
example, move it to the topic category and retitle it for the reader.

Keep general planning guides in Business Systems & Automation. For a project
story, link to its Work page for scope and status, the relevant service and
any useful companion guide. Link back from Work only after the story is public.
Keep /studio focused on the process clients follow.

### Changing an article's category later

A category is not part of the URL. Changing it keeps the slug, the
publication date and every inbound link, and needs no redirect. Archive
filters, category counts, the article's category label, `articleSection` in
structured data, Open Graph `article:section` and related-article scoring all
follow the new value automatically. When you move an article, check whether
its title, description, excerpt, intro and tags still suit the new category,
and remove studio-only tags. Set `updatedAt` only if the advice itself
changed (see Corrections).

## Accessibility

- Descriptive link text; never "click here".
- Alt text describes the content and purpose of the image.
- Don't rely on colour alone in diagrams; label things.
- Tables have header rows; comparisons that are really lists stay lists.

## Length

As long as the topic needs and no longer. Most articles are 1,200–2,500
words. Reading time is calculated automatically.

## Corrections

Fix factual errors promptly. For a substantive change, set `updatedAt`. Do
not silently change a conclusion; if the advice has changed, say so in the text.
