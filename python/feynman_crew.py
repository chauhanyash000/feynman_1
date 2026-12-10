import json
import sys
from typing import List
from pydantic import BaseModel, Field
from crewai import Agent, Task, Crew, Process


class StorySlide(BaseModel):
    step_label: str = Field(description="Short badge label like '1. THE PROBLEM', '2. THE MENTAL MODEL', '3. HOW IT WORKS', '4. WHY IT MATTERS'")
    headline: str = Field(description="Punchy 5-10 word headline in plain English")
    body: str = Field(description="2-3 short, crystal-clear sentences explaining this step with zero unexplained jargon")
    feynman_callout: str = Field(description="One-sentence 'Think of it like...' analogy or key takeaway for a speech bubble")
    accent_color: str = Field(description="One of: yellow, mint, sky, coral")


class JargonTerm(BaseModel):
    term: str = Field(description="Technical term from the paper")
    plain_definition: str = Field(description="One-sentence plain-English meaning")
    analogy: str = Field(description="Short everyday comparison")


class TeachBackQuestion(BaseModel):
    question: str = Field(description="Prompt asking the reader to explain a core idea in their own words")
    ideal_answer: str = Field(description="Clear 2-3 sentence model answer")


class FeynmanNote(BaseModel):
    category: str = Field(description="Short 1-2 word topic tag like 'AI & LLMs', 'Medicine', 'Climate', 'Education'")
    read_minutes: int = Field(description="Estimated reading time in minutes (usually 2 to 5)")
    tldr: str = Field(description="2-sentence plain-English hook for the feed card")
    mental_model: str = Field(description="The single core real-world analogy explaining the entire paper")
    story_slides: List[StorySlide] = Field(description="Exactly 4 to 5 sequential visual story cards")
    lecture_markdown: str = Field(description="Clean editorial lecture note in plain paragraphs for full-scroll reading")
    jargon_glossary: List[JargonTerm]
    teach_back_checks: List[TeachBackQuestion]


def run_feynman_crew(title: str, abstract: str) -> dict:
    deconstructor = Agent(
        role="Research Paper Deconstructor",
        goal="Strip away academic fluff and extract the core thesis, mechanism, and hardest jargon.",
        backstory="A sharp PhD researcher who reads hundreds of papers and spots what actually matters.",
        verbose=False,
    )

    educator = Agent(
        role="Feynman Visual Storyteller",
        goal="Turn dense research into a bite-sized, visual 5-step storyboard a curious 14-year-old can grasp immediately.",
        backstory="Combines Richard Feynman's first-principles clarity with growth.design's punchy, step-by-step storytelling.",
        verbose=False,
    )

    critic = Agent(
        role="Jargon & Gap Critic",
        goal="Eliminate hand-wavy logic, decode every technical term, and craft teach-back self-checks.",
        backstory="A ruthless editor who ensures every slide is crystal clear and every gap is closed.",
        verbose=False,
    )

    task_deconstruct = Task(
        description=(
            f"Analyze this research paper:\nTitle: {title}\nAbstract: {abstract}\n\n"
            "Extract: (1) the core problem, (2) the breakthrough mechanism, (3) real-world impact, "
            "and (4) 4 to 6 dense technical terms."
        ),
        expected_output="Structured breakdown of problem, mechanism, impact, and jargon.",
        agent=deconstructor,
    )

    task_storyboard = Task(
        description=(
            "Using the deconstruction, draft a 4-to-5 card Feynman Storyboard and a clean full-scroll lecture note. "
            "Anchor the entire explanation in one memorable real-world mental model. "
            "Every slide must have a punchy headline, 2-3 crisp sentences, and a speech-bubble callout."
        ),
        expected_output="A complete Feynman storyboard draft and plain-English lecture note.",
        agent=educator,
        context=[task_deconstruct],
    )

    task_audit = Task(
        description=(
            "Audit the storyboard and lecture note for any remaining unexplained jargon or logical leaps. "
            "Output the final validated FeynmanNote JSON with 4-5 story_slides, jargon_glossary, and 3 teach_back_checks."
        ),
        expected_output="Validated FeynmanNote JSON.",
        agent=critic,
        context=[task_deconstruct, task_storyboard],
        output_pydantic=FeynmanNote,
    )

    crew = Crew(
        agents=[deconstructor, educator, critic],
        tasks=[task_deconstruct, task_storyboard, task_audit],
        process=Process.sequential,
        verbose=False,
    )

    result = crew.kickoff()
    return result.pydantic.model_dump()


if __name__ == "__main__":
    payload = json.loads(sys.argv[1])
    note = run_feynman_crew(payload["title"], payload["abstract"])
    print("__FEYNMAN_JSON_START__")
    print(json.dumps(note))
    print("__FEYNMAN_JSON_END__")