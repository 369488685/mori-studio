"""Opt-in live story check using a single invented plot and the configured model."""

import asyncio
from pathlib import Path
from time import monotonic

from api.app.story import StoryPrompt, draft_story


async def check():
    text = (
        "小小邮差在森林找两颗星星，收齐后可以选择去海边跳舞或去雪地找雪人。用三幕完成，两种不同结局。"
    )
    started = monotonic()
    result = await draft_story(StoryPrompt(prompt=text, cloud=True))
    print("Valid scenes:", len(result.scenes), "after", round(monotonic() - started, 1), "seconds")
    print("Modes:", [s.mode for s in result.scenes])
    print("Places:", [s.place for s in result.scenes])
    print("Choice counts:", [len(s.choices) for s in result.scenes])
    print("First goal:", result.scenes[0].target)
    Path(".local/fictional-story.json").write_text(result.model_dump_json())


if __name__ == "__main__":
    asyncio.run(check())
