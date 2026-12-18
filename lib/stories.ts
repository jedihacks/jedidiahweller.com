import type { FieldNote } from "./field-notes";

function story(
  slug: string,
  topic: string,
  title: string,
  description: string,
  sections: string[][],
  sources: string[][],
): FieldNote {
  return {
    slug,
    topic,
    title,
    description,
    published: "2026-12-17",
    minutes: "2 min read",
    sections: sections.map(([title, ...paragraphs]) => ({ title, paragraphs })),
    sources: sources.map(([title, href]) => ({ title, href })),
  };
}

export const stories = [
  story(
    "automating-workflows-across-three-companies",
    "AI automation",
    "How we automated nearly 80% of our workflows across three companies",
    "What I count as automation at OpenForge, Startup Wars and Summon Worlds, and how to tell if it saves anyone time.",
    [
      [
        "Start with the handoff",
        "A QA specialist can explain exactly how to reproduce a bug. A marketer knows which line on a page is wrong. For years, the next step for both people was to write a ticket and wait for a developer.",
        "A coding assistant changes what they can hand over. The person who found the problem can propose a fix, show a preview and ask an engineer to check it. Our marketers and QA specialists are now contributing code.",
      ],
      [
        "Where the 80% comes from",
        "I estimate coverage by counting recurring internal workflows with an automated step and dividing by the number of recurring workflows I’m considering. A process counts once, even if several steps use AI. A reviewer can still reject the work. Across my three companies, that share is nearly 80%.",
        "Coverage gives me a picture of adoption. To decide whether to keep an automation, I want to know what the person receiving the work has to do differently.",
      ],
      [
        "Count review time twice if you have to",
        "Imagine a task that took 30 minutes. The new process takes five minutes to draft and ten to check. If half of those drafts come back for a second ten-minute review, your average is 20 minutes before you even count repair time.",
        "Pick a week’s worth of completed tasks. Count every handoff and correction. Ask the reviewer which failures were hardest to spot. That’s usually a better guide to the next change than the number of drafts produced.",
      ],
    ],
    [
      ["AI consulting and workflow examples", "/ai-automation/"],
      [
        "How QA and marketing ship code",
        "/blog/qa-and-marketers-shipping-code/",
      ],
    ],
  ),
  story(
    "qa-and-marketers-shipping-code",
    "Engineering leadership",
    "How I got my QA team and marketers shipping code",
    "A small change to a web form shows where a coding assistant helps and where an engineer needs to step in.",
    [
      [
        "Give the change a boundary",
        "Our QA and marketing teams can now contribute code. When someone asks me how to start, I suggest a change the author can recognize as correct by looking at the screen.",
        "Take a contact form. A consulting prospect shouldn’t have to supply an event date. The person who handles inquiries already knows which fields the visitor needs. They’re in a good position to describe the behavior and check the preview.",
      ],
      [
        "Write the test in plain language",
        "Here’s a brief I’d give a coding assistant. Show event details only when the visitor chooses a speaking engagement. Keep the name and message when they change topics. Leave the submission endpoint alone.",
        "A QA specialist can turn that into a browser test with Playwright. Switch from speaking to consulting, inspect the fields and check that an old event date doesn’t travel with the consulting message.",
      ],
      [
        "Make the review easy",
        "I want a pull request with the original problem, a small change, a screenshot and a test. If the tool also rewrote how the form stores data, that’s a reason to stop and split the work.",
        "The marketer checks the words in the preview. QA checks the interaction. An engineer reviews the change and decides whether it’s safe to release. The person closest to the problem stays with it through the whole process.",
      ],
    ],
    [
      ["See the contact form example", "/contact/"],
      ["Explore AI automation", "/ai-automation/"],
    ],
  ),
  story(
    "summon-worlds-ai-costs",
    "AI economics",
    "How we reduced AI operating costs by 40% at Summon Worlds",
    "A player looking around a room and a player asking about its history need different amounts of context.",
    [
      [
        "What does this turn actually need?",
        "Imagine you’re playing a story in Summon Worlds. You ask what’s on a table. Then you ask why the queen’s seal is on a letter lying there. Both requests are a sentence long. Only one might need a long stretch of the world’s history.",
        "That distinction matters every time we pay a model to read the context for a turn. Sending the same large bundle of information for every action has a cost that grows with the story.",
      ],
      [
        "Send less when the action is simple",
        "Our team worked on adapting context to the action. For a straightforward move, the immediate scene matters more than a long list of characters elsewhere in the world. For a question about established lore, the model needs the broader history.",
        "We also tested when a simple observation could skip a separate planning step. Ambiguous actions and scene changes deserve more care. An extra call is worth paying for when it keeps a story coherent.",
      ],
      [
        "Keep the product in the comparison",
        "Across our work on Summon Worlds, AI operating costs fell 40% and user engagement rose 60%. Those are overall product results. I can’t assign that change to any one prompt or routing rule.",
        "When you test a change like this, play through the same story twice. Count retries and look for the first contradiction. Saving a few cents on a turn that sends the player back to correct the story can be a bad trade.",
      ],
    ],
    [
      ["Summon Worlds case study", "/ventures/summon-worlds/"],
      ["Compare AI costs", "/blog/ai-llm-cost-comparison/#calculator"],
    ],
  ),
  story(
    "acquiring-an-ai-company",
    "Acquisitions",
    "What I learned acquiring an AI software company",
    "Buying Summon Worlds meant taking responsibility for the stories people had already built.",
    [
      [
        "Start with someone else’s saved work",
        "I acquired Summon Worlds in 2024. With a new product, you can start with a blank screen. With an existing storytelling app, someone has already spent hours building characters, places and relationships.",
        "That changes my first question about a redesign. Can someone who created a world yesterday open it tomorrow and recognize the people in it?",
      ],
      [
        "A model change is a product change",
        "A new model can pass technical tests and still give a familiar character a completely different voice. The most revealing demo is often an old conversation continued on the new system.",
        "I’d keep a small collection of representative stories with permission to use them for testing. Include a character with a secret, a long-running plot and two characters with similar names. Ask a reader where the story first stops making sense.",
      ],
      [
        "Know what you inherited",
        "Before buying an AI product, trace a single customer action to the services that make it possible. Who controls those accounts? What happens if a price changes? What work can only the previous owner do?",
        "That exercise gives the new team a concrete handoff plan and a short list of things to protect in the first release.",
      ],
    ],
    [
      ["My approach to technical due diligence", "/technical-due-diligence/"],
      ["Building Summon Worlds", "/ventures/summon-worlds/"],
    ],
  ),
  story(
    "when-to-hire-a-fractional-cto",
    "Fractional CTO",
    "When should a startup hire a fractional CTO?",
    "Look at the decisions waiting on your desk before you write a job description.",
    [
      [
        "Find the decisions with no owner",
        "Take the last five technical questions that landed with the CEO. Maybe the agency wants to rebuild the app, a senior developer wants to hire a specialist and the sales team has promised an integration.",
        "If each person is making a good case and nobody can compare the options, you have a leadership gap. A fractional CTO can make the choices explicit, take responsibility for them and work with the team to carry them out.",
      ],
      [
        "Check how often the team needs you",
        "If your engineering lead has a plan and needs someone to review one architecture decision, a focused advisory session may be enough. If people need coaching, incident management and executive decisions every day, start a full-time search.",
        "The space in between is where I tend to work. A team needs consistent leadership through a launch, a hiring cycle or a difficult change of vendors.",
      ],
      [
        "Agree on an exit condition",
        "Try finishing this sentence before the first call. By the end of this engagement, our team should be able to do something it can’t do today.",
        "For one team that might mean shipping without a vendor. For another it might mean explaining the cost of a new customer to the board. A specific outcome gives everyone a way to decide when the job is done.",
      ],
    ],
    [["My first 30 days with your team", "/fractional-cto/"]],
  ),
  story(
    "hiring-developers",
    "Engineering leadership",
    "What 12 years of building software has taught me about hiring developers",
    "A useful interview starts with a change the developer has already shipped.",
    [
      [
        "Follow one feature",
        "After 12 years leading software teams, I’m interested in how a developer thinks when the brief is incomplete. I ask them to choose a feature they shipped and explain who needed it, how they knew and what they chose to leave out.",
        "You learn a lot when they describe the first version. Did they talk to support? Did they notice a risky dependency early enough to change the plan?",
      ],
      [
        "Change one constraint",
        "Suppose their feature handles appointment reminders. Now the customer can move an appointment five minutes before the message goes out. What can go wrong?",
        "I listen for curiosity. Someone who asks how the queue handles an old reminder has noticed a real customer problem. They can describe a test before reaching for a particular tool.",
      ],
      [
        "Score the same things every time",
        "Write down what a good answer would demonstrate before interviews start. I’d look for a clear problem statement, a reasoned technical choice, a way to test it and evidence the candidate worked well with others.",
        "Ask interviewers to write their own observations before discussing them. A concrete example is easier to compare than a general impression of confidence.",
      ],
    ],
    [["How I work with engineering teams", "/fractional-cto/#engagements"]],
  ),
  story(
    "evaluating-a-software-company",
    "Technical due diligence",
    "How to evaluate a software company before acquiring it",
    "Follow a release, a customer action and a bill to see what the buyer will inherit.",
    [
      [
        "Ask for the last release",
        "A system diagram tells you what the team intends. A recent release shows how the team actually works. Ask someone to walk through the original request, the code change, the checks that ran and the deployment.",
        "If only one person can do the last step, ask how the team would handle a customer issue while that person is away.",
      ],
      [
        "Trace a paying customer",
        "Choose the feature that brings customers back. Have an engineer show which services it depends on and what happens when one is slow. Find the person who can explain the recovery process.",
        "In an AI app I’d also ask to see a failed generation and its retry. Both can land on the bill even though only one makes it into the product.",
      ],
      [
        "Put a decision beside each risk",
        "For every issue, write down the evidence, what remains uncertain, who can resolve it and when it matters. An account that cannot be transferred needs attention before the handoff. A slow reporting job might comfortably wait.",
        "End the review with a list of questions for the seller and a separate list of work for the first 90 days. Those lists have different owners and different deadlines.",
      ],
    ],
    [["Technical due diligence engagements", "/technical-due-diligence/"]],
  ),
  story(
    "why-i-built-startup-wars",
    "Entrepreneurship",
    "Why I built Startup Wars to teach entrepreneurship",
    "A simulation gives students the chance to make a difficult decision, live with the consequences and try again.",
    [
      [
        "What would you do with one more month of cash?",
        "I like asking students whether they’d hire another person or spend the money finding customers. There’s always a good argument for both. The interesting part comes when they have to choose and live with the next month’s cash balance.",
        "I built Startup Wars to put that experience inside a course. A student can take a risk they couldn’t afford in real life and still get a second attempt.",
      ],
      [
        "The instructor is a user too",
        "As head of product I have to think about the person getting a class ready on Monday morning. An instructor needs to set up the simulation, get students into it and know what to discuss afterward.",
        "We brought course setup, billing and publishing into one workflow. Working with educators on the product keeps the teaching experience in the design conversation.",
      ],
      [
        "Leave room for the debrief",
        "More than 12,000 learners have used Startup Wars. The conversation I want after a round starts with a prediction. What did you expect to happen? What surprised you? What would you change if you could run that month again?",
        "That last question is the reason to use a simulation. You can go back and find out.",
      ],
    ],
    [
      ["The Startup Wars case study", "/ventures/startup-wars/"],
      ["Teaching entrepreneurship workshops", "/speaking/"],
    ],
  ),
];
