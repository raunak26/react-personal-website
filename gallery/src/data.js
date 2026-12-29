const career = [
  {
    title: 'OpenAI',
    role: 'Applied Evals',
    dates: 'Nov 2025 — Present',
    label: 'Calibration',
    type: 'Polished chrome · Digital sculpture',
    place: 'San Francisco, CA',
    job: 'Member of Technical Staff',
    description:
      'How do you tell if a new model is actually more useful? I design evaluations that turn questions about model behavior into tests we can repeat and learn from.',
    note:
      'As the chrome ribbon turns, six petals briefly line up into a blossom. Each angle reveals a different crossing, just as each evaluation reveals a different side of a model.',
    color: '#48546a',
    link: 'https://openai.com/',
    linkLabel: 'OpenAI'
  },
  {
    title: 'Microsoft',
    role: 'M365 Copilot · AI Evaluation',
    dates: 'From Dec 2023',
    label: 'Signal / Noise',
    type: 'Glass relief · Digital study',
    place: 'Mountain View, CA',
    job: 'Software Engineer',
    description:
      'I built a system that compared model behavior across versions of Microsoft 365 Copilot. It flagged regressions as they happened and reduced the time engineers spent investigating them by 60%.',
    note:
      'Two sets of lines cross four panes of colored glass. Where the lines pull apart, you can spot a change in the signal. That’s the idea behind comparing two versions of Copilot.',
    color: '#0078d4',
    link: 'https://www.microsoft.com/microsoft-365/copilot',
    linkLabel: 'Microsoft 365 Copilot'
  },
  {
    title: 'Microsoft Research',
    role: 'Semantic Machines',
    dates: 'Aug 2022 — Dec 2023',
    label: 'Many Turns',
    type: 'Generative print',
    place: 'Mountain View, CA',
    job: 'Software Engineer',
    description:
      'I worked on the systems that let Copilot carry context from one turn of a conversation to the next. I also built a scheduler that scaled real-time model calls from 1,000 to 15,000 concurrent sessions.',
    note:
      'A bundle of fine threads connects two branching networks. The threads carry the shape of the first turn into the next, like context in a conversation.',
    color: '#008d91',
    link: 'https://www.microsoft.com/en-us/research/project/semantic-machines/',
    linkLabel: 'Semantic Machines'
  },
  {
    title: 'MasterClass',
    role: 'Core Infrastructure & Growth',
    dates: 'Jun — Dec 2021',
    label: 'Sequence',
    type: 'Digital film study',
    place: 'San Francisco, CA',
    job: 'Software Engineer',
    description:
      'I built tools that made it easier for teams to publish a new class. Automating the launch process cut the time in half and let nontechnical teams manage releases themselves.',
    note:
      'Follow the red filmstrip from left to right and watch the sun rise over the mountains. The folds bring fourteen frames together in a single M.',
    color: '#b51025',
    link: 'https://www.masterclass.com/',
    linkLabel: 'MasterClass'
  },
  {
    title: 'UC Davis',
    role: 'Technology & Community',
    dates: '2020 — 2022',
    label: 'Davis in Gold',
    type: 'Digital screen print',
    place: 'Davis, CA',
    job: 'Student leadership & volunteering',
    description:
      'At #include, I led a team of more than 60 students building websites for nonprofits. I also taught Python workshops with Women in Data and led web development for SacHacks.',
    note:
      'Rows of gold lead back to the campus water tower. In the companion print the fields turn blue and California poppies come into bloom.',
    color: '#124973',
    link: 'https://sachacks-2021.devpost.com/',
    linkLabel: 'SacHacks'
  }
]

function volunteer(title, role, job, dates, place, label, color, description, note, link, linkLabel) {
  return {
    title,
    role,
    job,
    dates,
    place,
    label,
    color,
    description,
    note,
    link,
    linkLabel,
    type: title === 'TEALS' ? 'Kinetic sculpture' : 'Generative print'
  }
}
const community = [
  volunteer(
    'TEALS',
    'Computer science mentoring',
    'Microsoft TEALS volunteer',
    'From Jul 2024',
    'Irvington High School · Fremont, CA',
    'Hello, World',
    '#008987',
    'I taught AP Computer Science concepts to a class of more than 40 students at Irvington High School. I also mentored students as they broke their own coding projects into problems they could solve.',
    'A little robot waves hello, wearing its first line of code. Look closely at the blocks, pins and joints and you can see how a big project breaks down into parts a student could build.',
    'https://www.microsoft.com/en-us/teals',
    'Microsoft TEALS'
  ),
  volunteer(
    '#include',
    'Websites for nonprofits',
    'Director of Technology · Front End',
    'Mar 2021 — Jun 2022',
    'UC Davis · Davis, CA',
    'Building Together',
    '#0e7060',
    'I led more than 60 students building websites for nonprofits. We changed how we planned and delivered projects so teams could publish updates twice as often.',
    'Layers of color build a pair of HTML brackets. The companion print takes apart the hash in #include, showing how four simple beams become one structure.',
    'https://includedavis.com/',
    '#include at Davis'
  ),
  volunteer(
    'Women in Data',
    'Python workshops',
    'Technical Workshops Lead',
    'Jan 2021 — Jun 2022',
    'UC Davis · Davis, CA',
    'Data Points',
    '#b84730',
    'I ran a series of Python and Jupyter workshops. During that time, club membership grew by 85%. I also built a machine learning project using a public dataset.',
    'A face emerges from a field of connected points. In the companion print, two clusters of 100 and 185 dots show the 85% growth in club membership on a relative scale.',
    'https://www.womenindata.org/',
    'Women in Data'
  ),
  volunteer(
    'SacHacks',
    'Hackathon web experience',
    'Lead Web Developer',
    'Nov 2020 — Dec 2021',
    'Davis, CA',
    'River Circuit',
    '#2545a8',
    'I redesigned the hackathon website, added analytics and helped move the codebase to newer frameworks. Participation increased by 45%.',
    'The gold of Sacramento’s Tower Bridge breaks into pixels on the river. Across the next canvas, circuit traces lead to the Capitol.',
    'https://sachacks-2021.devpost.com/',
    'SacHacks III'
  ),
  volunteer(
    'Lovelace',
    'Inclusive hackathons',
    'Web development · SacHacks',
    'Apr 2021',
    'Davis, CA',
    'Mechanical Lace',
    '#ad421c',
    'As part of SacHacks, I developed the website for Lovelace, a hackathon created to bring more women and people from underrepresented communities into the event.',
    'Repeated turns of a curve weave a pattern of lace. The punched bands along the edges nod to Ada Lovelace and the programs she imagined for the Analytical Engine.',
    'https://lovelace-hacks.devpost.com/',
    'Lovelace Hacks'
  )
]
export const rooms = [
  {
    slug: 'engineer',
    name: 'Work Experience',
    category: 'Career',
    works: career,
    turnMs: 24000,
    about:
      'I work on model evaluation at OpenAI. These five pieces trace my path from UC Davis through product engineering and conversational AI.'
  },
  {
    slug: 'community',
    name: 'Volunteer Experience',
    category: 'Community',
    works: community,
    turnMs: 46000,
    about:
      'I’ve taught programming in a high school classroom, led workshops at UC Davis and helped students build websites together. These pieces are about the people I learned with.'
  }
]
