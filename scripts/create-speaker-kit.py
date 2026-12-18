"""Generate the public speaker kit and one-page resume using ReportLab."""
from pathlib import Path
from reportlab.pdfgen import canvas
from reportlab.lib.colors import HexColor
from reportlab.platypus import Paragraph
from reportlab.lib.styles import ParagraphStyle

out = Path(__file__).resolve().parents[1] / 'public' / 'downloads'
out.mkdir(exist_ok=True, parents=True)
ink, muted, orange, teal = map(HexColor, ['#171c1e', '#404d51', '#ae451b', '#216862'])
url = 'https://jedidiahweller.com/'
linkedin = 'https://www.linkedin.com/in/jedidiahweller/'


def document(slug, title):
    pdf = canvas.Canvas(str(out / f'jedidiah-weller-{slug}.pdf'), pagesize=(612, 792), invariant=True)
    pdf.setTitle(f'Jedidiah Weller | {title}')
    pdf.setAuthor('Jedidiah Weller')
    return pdf


def write(text, top, size=11, color=muted, bold=False, x=48, width=516):
    style = ParagraphStyle('text', fontName='Helvetica-Bold' if bold else 'Helvetica',
                           fontSize=size, leading=size*1.4, textColor=color)
    paragraph = Paragraph(text, style)
    _, height = paragraph.wrap(width, 750)
    assert top-height > 58, text
    paragraph.drawOn(c, x, top-height)
    return top-height


def page(section, title, subtitle, footer, target):
    c.setFillColor(ink)
    c.rect(0, 642, 612, 150, fill=1, stroke=0)
    c.setFillColor(HexColor('#ff914d'))
    c.setFont('Helvetica-Bold', 11)
    c.drawString(48, 750, 'JEDI.    /    ' + section)
    c.setFillColor(HexColor('#ffffff'))
    c.setFont('Helvetica-Bold', 30)
    c.drawString(48, 701, title)
    c.setFont('Helvetica', 13)
    c.drawString(48, 670, subtitle)
    c.setStrokeColor(HexColor('#d4dad7'))
    c.line(48, 55, 564, 55)
    c.setFont('Helvetica-Bold', 10)
    c.setFillColor(teal)
    c.drawString(48, 32, footer)
    c.linkURL(target, (48, 24, 315, 48))
    c.drawRightString(564, 32, 'linkedin.com/in/jedidiahweller')
    c.linkURL(linkedin, (390, 24, 564, 48))


def section(label, top):
    return write(label.upper(), top, 10, orange, True)-7


def entry(title, body, top):
    y = write(title, top, 13, ink, True)
    return write(body, y-4)


c = document('resume', 'Resume')
page('PHILADELPHIA, PA', 'Jedidiah Weller', 'Founder   /   Fractional CTO   /   Product builder',
     'jedidiahweller.com/contact/', url+'contact/')
y = section('Profile', 615)
y = write('Technology founder with 12 years leading software teams. I help founders and executives set product direction, manage engineering and vendors, evaluate software acquisitions and automate recurring work with AI.', y)
y = section('Experience', y-21)
for title, body in [
    ('Summon Worlds   /   Owner, Product &amp; AI Strategy   /   2024 - present',
     'Acquired an AI worldbuilding platform and led the product and engineering work on a live rebuild. Reduced AI operating costs by 40% and increased user engagement by 60%.'),
    ('Startup Wars   /   Founder &amp; Head of Product   /   2020 - present',
     'Built an entrepreneurship simulation platform used by more than 12,000 learners. Lead product design, educational partnerships and platform strategy. Unified course setup, billing and publishing for instructors.'),
    ('OpenForge   /   Founder &amp; CEO   /   2018 - present',
     'Built a consultancy of more than 30 people. Led product strategy, design and engineering for products serving 20M+ people. Led the King Arthur Baking mobile app engagement (2,700+ recipes, 4.8+ rating) and Medical Mutual’s member app redesign.'),
    ('Webjunto   /   Co-CEO &amp; Head of Technology   /   2014 - 2018',
     'Led technology, partnerships and outreach for a Philadelphia design and development company. Earlier roles included operations at Geeklist and engineering at Unisys and Analytical Graphics.')
]:
    y = entry(title, body, y)-15
y = section('Engineering &amp; product', y-3)
y = write('TypeScript, Angular, Ionic, Node.js, C#, .NET, mobile architecture, AI evaluation, cost optimization, user research, prototyping and release planning.', y)
y = section('Education &amp; recognition', y-16)
write('Drexel University, BS in Computer Science, 2012   /   Drexel Magazine 40 Under 40, 2026', y)
c.save()

c = document('speaker-kit', 'Speaker Kit')
target = url+'contact/?topic=speaking'
page('SPEAKER KIT    /    1 OF 2', 'Jedidiah Weller', 'AI, product engineering and entrepreneurship',
     'Invite Jedi to speak at jedidiahweller.com', target)
y = section('Introduction for event hosts', 603)
y = write('Jedidiah Weller is a Philadelphia-based technology founder and fractional CTO. He founded OpenForge and Startup Wars and acquired Summon Worlds in 2024. His teams have helped build products used by more than 20 million people. A 2026 Drexel Magazine 40 Under 40 honoree, Jedi speaks about AI, product engineering and learning entrepreneurship by doing.', y, 13, ink)
y = section('Session formats', y-30)
y = entry('Keynotes and founder conversations', 'Go behind a product decision, from acquiring an AI business to helping marketers and QA specialists contribute code. Audiences learn how to weigh competing priorities and judge the results.', y)
y = entry('Hands-on workshops', 'Bring a workflow, a cost estimate or a classroom decision. We will work through the assumptions together and leave with an experiment the group can run.', y-18)
y = section('Previous appearances', y-30)
y = write('DeveloperWeek 2019 featured Jedi’s workshop on collaboration between designers and developers and his executive talk on building a common language across disciplines.', y)
y = section('Planning an event', y-30)
y = write('Share the date, audience, location or time zone and the question you want people to leave ready to answer. We’ll agree on the format, timing and scope together.', y)
write(f'<link href="{url}speaking/">Watch the speaking video</link>     /     <link href="{target}">Send event details</link>', y-13, 11, teal, True)
c.showPage()
page('SPEAKER KIT    /    2 OF 2', 'Talks and workshops', 'Six starting points for your audience',
     'Invite Jedi to speak at jedidiahweller.com', target)
y = 603
for label, title, body in [
    ('Operations', 'How We Automated Nearly 80% of Our Workflows with AI', 'Identify a recurring process, pick the right step to automate and measure the time left after human review and corrections.'),
    ('Engineering leadership', 'My Marketers and QA Team Are Now Writing Code', 'Follow a change from a bug report to a tested pull request. Decide who checks the words, behavior and code before release.'),
    ('AI economics', 'The Real Economics of Running AI Products', 'Compare APIs, rented GPUs and hardware you own. See how the cost of retries and human review changes the result.'),
    ('Company building', 'From Agency Founder to Product Founder', 'Explore what changes when you have to find the customer, choose what ships and pay for support after every release.'),
    ('Acquisitions', 'What I Learned Acquiring an AI Software Company', 'Examine the operating costs, handoff risks and first product decisions that come with buying an AI business.'),
    ('Education', 'Teaching Entrepreneurship Through Simulation', 'Run a classroom decision about hiring or pricing. Turn the results into a discussion about cash flow, uncertainty and risk.')
]:
    y = entry(title, body, section(label, y))-18
c.save()
