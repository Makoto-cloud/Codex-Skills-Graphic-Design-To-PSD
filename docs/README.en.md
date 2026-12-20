<p align="center">
  <img src="images/banner.png" alt="Skills — Graphic Design" width="720">
</p>

<h1 align="center">Design to PSD for Codex</h1>

<p align="center">
  Turn a reference image into a ready-to-use PNG and a layered Photoshop PSD.<br>
  <strong>A Codex skill by EHANZ</strong>
</p>

<p align="center">
  <a href="#example">Example</a> ·
  <a href="#get-started">Get started</a> ·
  <a href="#editing-in-photoshop">Editing in Photoshop</a> ·
  <a href="../README.md">Bahasa Indonesia</a>
</p>

**Remotion Graphic Still** helps you rebuild a poster, flyer, thumbnail, or social graphic from a static image. Codex recreates the background, headline, subject, and accents as separate elements. Keep the composition you like and change the theme, dimensions, or copy.

## Example

![A magenta graduation poster on the left and an orange workplace adaptation on the right](images/result.png)

The adaptation keeps the position of the headline and the angle of the traffic light. The theme shifts from **Wisuda** (graduation) to **Kerja** (work). A briefcase replaces the graduation cap, and orange takes the place of magenta.

## Get started

You need **Codex CLI or the IDE extension**, **Node.js**, and **npm**. Codex needs permission to run local commands and download any missing dependencies and browser binaries.

1. Clone the repository or choose **Code → Download ZIP** on GitHub and extract it.
2. Open the folder containing `README.md` and `.agents` in Codex. The skill is already in [`.agents/skills/remotion-graphic-still/`](../.agents/skills/remotion-graphic-still/).
3. Type `/skills` or `$` and look for **Remotion Graphic Still**. If it doesn't appear, restart Codex from that folder.
4. Attach your reference image and any assets, then send the following prompt.

```text
$remotion-graphic-still
Recreate the design in the attached reference image.
```

Codex will ask for any missing details. To specify the full design in one message, try this example.

```text
$remotion-graphic-still
Adapt the attached poster for a workplace campaign.
Use a 1080 × 1350 px canvas (4:5) and an orange palette.
Keep the angle of the traffic light. Replace the graduation cap with a briefcase.
Use “Kerja” as the headline, “Lingkungan” as the label, and “Kerja Nyaman,
Hasil Maksimal” as the supporting copy.
Put the background, headline, label, traffic light, and supporting copy on separate layers.
Deliver the final PNG, layered PSD, and React source so I can revise the text later.
```

<details>
<summary><strong>Use the skill in other projects</strong></summary>

Copy the entire [`remotion-graphic-still`](../.agents/skills/remotion-graphic-still/) folder into one of the locations below. Include the `agents`, `references`, and `scripts` subfolders.

| Scope | Destination |
| --- | --- |
| One project | `.agents/skills/` inside that project |
| All projects on Windows | `%USERPROFILE%\.agents\skills\` |
| All projects on macOS or Linux | `~/.agents/skills/` |

Check that the final path ends in `.agents/skills/remotion-graphic-still/SKILL.md`. See the [Codex skills guide](https://developers.openai.com/codex/skills/) for additional installation options.

</details>

## Editing in Photoshop

By default, Codex delivers two files with matching canvas dimensions.

| File | What you can do |
| --- | --- |
| **PNG** | Review the full composition or publish the finished image. |
| **PSD** | Select an element in the **Layers** panel to move it, hide it, or edit its pixels. |

> [!IMPORTANT]
> **PSD layers are rasterized.** You can reposition the headline with the **Move Tool**, but you can't retype it with the **Type Tool**. To change the wording, ask Codex to update the React source and export again. Request the source alongside the PNG and PSD if you plan to revise it later.

The skill reconstructs visible elements from the reference. It can't recover the original layer stack or hidden parts of an object. Provide the original logos, photos, and fonts for a closer match.

## How it works

1. [**Analyze the reference**](../.agents/skills/remotion-graphic-still/SKILL.md) — Codex identifies the aspect ratio, layout, typography, colors, and stacking order.
2. [**Render the artwork**](../.agents/skills/remotion-graphic-still/references/remotion-still.md) — React and Remotion Still render the full PNG and a separate PNG for each layer.
3. [**Export the PSD**](../.agents/skills/remotion-graphic-still/references/psd-export.md) — The [export script](../.agents/skills/remotion-graphic-still/scripts/export-psd.cjs) composites the layers from bottom to top, compares the result with the final PNG, and checks the PSD dimensions, layer count, and names.

This repository contains the skill, technical guides in Indonesian, the export script, and example images. Codex creates the React project and PSD when you run the skill.
