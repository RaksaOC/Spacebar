# Checking the spelling and grammar checker

    node tools/spell/check.mjs                                    every case in cases.txt
    node tools/spell/check.mjs tools/spell/cases.txt 0/3          a third of them (0/3, 1/3 and 2/3 can run side by side; more than 3 fill the memory)

A line in `cases.txt` is `sentence => the first suggestion` (`-` when any mark will do), or `= sentence` when nothing may be marked.
Run it after every change to `src/frontend/bundles/viewers/spell.ts` or `spell/`, once the worker is built (the command is at the top of `spell.ts`).

- `rules.ts`: patterns of words. `tagged.ts`: rules that need to know which word is a verb or a noun (compromise). `common.ts`: common words, for the order of suggestions.
- A new rule needs sentences it should mark and correct ones it could hit by mistake. Prepositions are the riskiest: "resulted to" is wrong, "the results to her friends" is not.
- Wrong marks people report are in the admin panel, under Spelling.

Measured on 30 December 2026 with 747 sentences by English learners (JFLEG, test half, not used while writing the rules; its licence is non-commercial, so it isn't kept here):
535 of 1,822 mistakes marked, the right fix first for 455 of 630 marks, one mark in 296 words that nobody agreed with.
