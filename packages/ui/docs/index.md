# Andes NG components

Pick a component here, then read its page before writing a template, starting with its "Not for". Import everything from `@andes-ng/ui`; design values come from [tokens.md](tokens.md). When none fits, say so instead of inventing one.

| Component | Use it for |
| --- | --- |
| [accordion](accordion.md) | Stacked sections the person expands and collapses in place, one or several open at a time: FAQs, grouped settings, long detail pages. |
| [alert](alert.md) | A message that stays in the page to tell the person about a state or a problem, with a severity, optional actions and an optional close button. With `banner` it spans the top of a page or section. |
| [anchor](anchor.md) | A table of contents for the sections of one long page: it highlights the section being read and scrolls to a section on click. The links come from `items`, from projected `andes-anchor-link` elements or from the headings of the content (`headingsFrom`). |
| [avatar](avatar.md) | Representing a person or an entity with a picture, falling back to initials or an icon. Avatars can carry a presence badge and be stacked in a group that collapses the extra ones. |
| [badge](badge.md) | A small count, dot or status marker attached to another element or shown beside a label, such as unread items or a process state. `andes-badge-ribbon` marks a whole card or block with a corner label. |
| [breadcrumb](breadcrumb.md) | Showing where the current page sits in a hierarchy, with links back to each ancestor. Long trails can collapse into a menu. |
| [button](button.md) | An action the person triggers: save, delete, open a dialog. With `href` it is a link that looks like a button. |
| [calendar](calendar.md) | A date grid that is always visible on the page, to pick a day, a range or several dates, or to show content inside each day with a full-size layout. |
| [card](card.md) | A bounded surface that groups the content and actions of one subject, with an optional header, tabs and loading state. - The whole card as one destination or action: `href`, or `clickable` with `(cardClick)`. Its own buttons and links keep working on their own. - Choosing a plan or an option: `selectable` with `selected`. - A group of settings the reader can close: `collapsible` with `collapsed`. The toggle lives in `andes-card-header`, so a collapsible card needs one. The height animates where the browser supports `interpolate-size`, and snaps elsewhere. Give an actionable card an `andes-card-title` or an `actionLabel` so its link or button has a name. Text under it can't be selected with the pointer, and `selectable` is ignored when `href` is set. |
| [carousel](carousel.md) | Showing slides one view at a time with arrows, dots, swipe or autoplay. `andes-carousel-scroller` is a horizontal row of cards the person scrolls through. |
| [cascader](cascader.md) | Picking one or several paths through a hierarchy, one column per level, from a field that opens on demand: country, region and city. |
| [checkbox](checkbox.md) | Ticking or unticking an independent option, or choosing any number of options from a short visible list with `andes-checkbox-group`. |
| [collapsible](collapsible.md) | One region that the person shows or hides with its own trigger, such as advanced filters, the lines of an order or a long text with Show more. |
| [color-picker](color-picker.md) | Choosing a color or a gradient, from a swatch that opens a panel with presets and format inputs. `andes-color-picker-panel` shows the same panel inline. |
| [combobox](combobox.md) | A text field that filters a list of suggestions while the person types and keeps the picked value, single or multiple. It can also accept free text or create new options. |
| [context-menu](context-menu.md) | Actions on a specific area or row, opened by right click, long press or the keyboard. |
| [date-picker](date-picker.md) | Entering a date, a date range, several dates or a time from a form field, by typing or from a panel that opens on demand. `picker` selects weeks, months, quarters or years. |
| [dialog](dialog.md) | A modal window over the page for a short task or detail that keeps the person in context. `andes-alert-dialog` is for confirming a consequential action, such as a deletion. |
| [divider](divider.md) | A thin line that separates blocks, or inline items when vertical. A horizontal one can carry a short text. `andes-separator` is the same component. |
| [drawer](drawer.md) | A panel that slides up from the bottom edge for a short task or detail over the page. |
| [dropdown-menu](dropdown-menu.md) | A list of actions or view options that opens from a button, with groups, submenus and checkable items. `andes-dropdown-button` pairs a main action with a menu of related ones. |
| [empty](empty.md) | Saying that a place has nothing to show (no records, no results), with an illustration, a message and an optional action. |
| [form-field](form-field.md) | Wrapping one form control with its label, help text, required mark and validation messages. The `[andesForm]` directive sets the layout and submit behavior shared by all the fields of a form. |
| [image](image.md) | Showing a content picture with loading and fallback states and a full-screen preview with zoom and rotation. `andes-image-group` lets the preview move between several pictures. |
| [input](input.md) | One line of free text in a form: names, emails, addresses. The same family has `andes-input-password`, `andes-input-search`, `andes-input-otp` for one-time codes and `andes-input-group` to join controls. |
| [input-number](input-number.md) | Typing or stepping a numeric value with limits, precision and formatting as a decimal, a currency or a percentage. |
| [kbd](kbd.md) | Showing a keyboard key or shortcut as key caps, with glyphs that follow the platform, and running a command from the keyboard. |
| [mentions](mentions.md) | Longer text where typing a trigger character such as `@` suggests people or topics to insert: comments and messages. |
| [org-chart](org-chart.md) | Drawing a reporting hierarchy as connected cards that can be panned, zoomed, expanded, searched and exported. |
| [pagination](pagination.md) | Moving through a long set of records one page at a time, with an optional page size changer, quick jumper and total. |
| [palette](palette.md) | The list of named decorative hues (`ANDES_PALETTE_COLORS`, type `AndesPaletteColor`) accepted by `andes-tag` and `andes-badge`, for telling categories apart. It is data, not something to place in a template. |
| [popconfirm](popconfirm.md) | Asking for a quick confirmation next to the control that triggered a small, low-stakes action. |
| [popover](popover.md) | A floating panel anchored to its trigger, holding extra details or a few controls that open on demand. |
| [progress](progress.md) | Showing how far a task or a quantity has advanced, as a bar, circle or dashboard. |
| [qr-code](qr-code.md) | Showing a link or other text as a code that a camera can scan, with loading, expired or scanned states when the code is time bound. |
| [radio-group](radio-group.md) | Choosing exactly one option from a short set where all of them stay visible, as radios, buttons or cards. |
| [rate](rate.md) | Giving or showing a score on a small scale of symbols, stars by default. |
| [rich-text-editor](rich-text-editor.md) | Writing text that keeps its formatting: comments, messages of a channel, emails and documents with variables, templates, images and tables. |
| [scroll-area](scroll-area.md) | A region of fixed height or width that scrolls with slim themed scrollbars: a chat or a log (`stickToBottom`), a list that loads more (`reachedEnd`), a side navigation that keeps its place (`restoreKey`) or a horizontal strip. |
| [segmented](segmented.md) | Picking one of a few short options shown side by side, typically to change a view, mode or range. |
| [select](select.md) | Picking one or several values from a list that opens on demand, inside a form or a filter bar. |
| [sheet](sheet.md) | A panel that slides in from an edge of the screen to complement the current page: a record detail, filters or a secondary form. |
| [skeleton](skeleton.md) | Holding the shape of content while it loads, so the layout does not jump when it arrives. |
| [slider](slider.md) | Picking a number, or a range between two numbers, by dragging along a bounded scale where the approximate position matters. |
| [splitter](splitter.md) | Areas side by side or stacked that the person resizes by dragging the line between them, such as a list and its detail. |
| [steps](steps.md) | Showing progress through an ordered flow such as a wizard, onboarding or order tracking. |
| [switch](switch.md) | Turning a single setting on or off, where the change takes effect right away. |
| [table](table.md) | Records compared by the same columns, with sorting, filtering, selection or pagination. |
| [tabs](tabs.md) | Splitting related content into panels on the same screen, showing one at a time. |
| [tag](tag.md) | A short label that categorizes or states the status of an item, optionally removable or checkable. |
| [template-engine](template-engine.md) | Rendering templates with variables for notifications and documents, in the browser, a worker or a server, without evaluating code. |
| [textarea](textarea.md) | Free text that can run over several lines, such as a comment or a description, with optional character count and automatic height. |
| [toast](toast.md) | Brief, non-blocking feedback after something happened: call `AndesToastService` (notifications) or `AndesMessageService` (short messages) and mount one `andes-toast-viewport` in the app. |
| [toggle](toggle.md) | A button that stays pressed, alone (bold, pin) or grouped in `andes-toggle-group` for one or several choices in a toolbar. |
| [toolbar](toolbar.md) | A row of controls that act on the same thing, such as the formatting of a text or the rows of a table: one tab stop, arrow keys between the controls, and a "More" panel for what does not fit. Pin the controls that must stay in the row. |
| [tooltip](tooltip.md) | A short description of a control, shown on hover or focus. |
| [tree](tree.md) | Browsing, selecting or checking items in a hierarchy that stays visible on the screen. |
| [tree-select](tree-select.md) | Picking one or several values from a hierarchy shown in a panel that opens on demand, inside a form or a filter bar. |
| [upload](upload.md) | Letting a person pick or drop files and send them, with the file list, progress and preview. |
| [watermark](watermark.md) | Repeating a faint text or image over content, or stamping it once (`layout="single"`), to mark it as a draft or confidential, or to show who is viewing it. It deters copying and does not protect the data. `content` may hold `{name}` placeholders filled from `vars`; pass dates already formatted. The mark is printed and exported to PDF; `[print]="false"` prints the content without it. Under a dark theme set `font.color`, or the default mark is too pale for paper. `tampered` fires after the mark was removed, hidden or restyled and has been put back. |
