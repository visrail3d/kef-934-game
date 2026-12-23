<div dir="rtl">

<div align="center">

<img src="assets/banner.png" alt="مهارة 3d-artist للعمل في Blender مع Codex وClaude Code" width="800">

**فنّان ثلاثي الأبعاد للعمل في Blender مع Codex وClaude Code** من صاحب قناة [<span dir="ltr">@studioigor</span>](https://www.youtube.com/@studioigor) على يوتيوب.

أرسل إلى المساعد صورة مرجعية. سيصمّم بيئة أو شخصية ثلاثية الأبعاد في Blender ويقارن النتيجة بالصورة الأصلية.

<div dir="ltr">

[English](README.md) · **العربية** · [Русский](README.ru.md)

![Codex skill](https://img.shields.io/badge/Codex-skill-10A37F)
![Claude Code skill](https://img.shields.io/badge/Claude_Code-skill-D97757)
[![YouTube @studioigor](https://img.shields.io/badge/YouTube-@studioigor-FF0000?logo=youtube&logoColor=white)](https://www.youtube.com/@studioigor)
[![MIT](https://img.shields.io/badge/license-MIT-blue)](LICENSE)

</div>

</div>

## التثبيت بطلب واحد

أرسل هذا الطلب إلى Codex أو Claude Code.

<div dir="ltr">

```text
Install the 3d-artist skill from https://github.com/studioigor/3d-artist-skill
```

</div>

أرفق الصورة المرجعية وأرسل طلبًا قصيرًا. استخدم <code dir="ltr">$3d-artist</code> في Codex أو <code dir="ltr">/3d-artist</code> في Claude Code.

<div dir="ltr">

```text
$3d-artist صمّم بيئة ثلاثية الأبعاد في Blender بناءً على هذه الصورة المرجعية.
```

```text
/3d-artist صمّم شخصية في Blender بناءً على هذه الصورة المرجعية.
```

</div>

## ما الذي تحتاج إليه؟

لمراجعة صورة جاهزة، يكفي أن يتمكّن المساعد من رؤيتها. لتعديل المشهد أو تصيير صور جديدة، يحتاج المساعد إلى إمكانية تشغيل [Blender](https://www.blender.org/download/). تحتوي المهارة على تعليمات فقط، من دون نصوص برمجية أو إضافات أو نماذج ثلاثية الأبعاد.

للتثبيت اليدوي، ضع ملف [SKILL.md](SKILL.md) في مجلد [<code dir="ltr">~/.agents/skills/3d-artist/</code>](https://developers.openai.com/codex/skills/) عند استخدام Codex، أو [<code dir="ltr">~/.claude/skills/3d-artist/</code>](https://code.claude.com/docs/en/skills) عند استخدام Claude Code. لعرض اسم المهارة ووصفها في Codex، انسخ أيضًا ملف [agents/openai.yaml](agents/openai.yaml) إلى المجلد الفرعي <code dir="ltr">agents/</code> داخل مجلد المهارة.

[رخصة MIT](LICENSE) · [<span dir="ltr">@studioigor</span>](https://www.youtube.com/@studioigor)

</div>
