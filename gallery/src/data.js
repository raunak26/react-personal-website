const career = [
  {
    title: 'OpenAI',
    role: 'Applied Evals',
    dates: 'Nov 2025 — Present',
    label: 'Calibration',
    type: 'Digital sculpture',
    place: 'San Francisco, CA',
    job: 'Member of Technical Staff',
    description:
      'How do you tell if a new model is actually more useful? I design evaluations that turn questions about model behavior into tests we can repeat and learn from.',
    note:
      'The ribs of this sculpture follow one continuous curve. Shift your viewpoint and a different pattern comes into focus, much like looking at a model through different evaluations.',
    color: '#193cdb',
    link: 'https://openai.com/',
    linkLabel: 'OpenAI'
  },
  {
    title: 'Microsoft',
    role: 'M365 Copilot · AI Evaluation',
    dates: 'From Dec 2023',
    label: 'Signal / Noise',
    type: 'Generative print',
    place: 'Mountain View, CA',
    job: 'Software Engineer',
    description:
      'I built a system that compared model behavior across versions of Microsoft 365 Copilot. It flagged regressions as they happened and reduced the time engineers spent investigating them by 60%.',
    note:
      'Two families of lines begin together. Where they drift apart, a change that might be invisible in a single line becomes easy to spot.',
    color: '#333333',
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
      'Each green branch inherits the direction of its parent. Together the branches trace the many ways a conversation can unfold.',
    color: '#0a7860',
    link: 'https://www.microsoft.com/en-us/research/project/semantic-machines/',
    linkLabel: 'Semantic Machines'
  },
  {
    title: 'MasterClass',
    role: 'Core Infrastructure & Growth',
    dates: 'Jun — Dec 2021',
    label: 'Sequence',
    type: 'Generative print',
    place: 'San Francisco, CA',
    job: 'Software Engineer',
    description:
      'I built tools that made it easier for teams to publish a new class. Automating the launch process cut the time in half and let nontechnical teams manage releases themselves.',
    note:
      'A sequence of luminous strips echoes the frames of a film. Each one marks a step between the first recording and a class going live.',
    color: '#a0451d',
    link: 'https://www.masterclass.com/',
    linkLabel: 'MasterClass'
  },
  {
    title: 'UC Davis',
    role: 'Technology & Community',
    dates: '2020 — 2022',
    label: 'Assembly',
    type: 'Geometric print',
    place: 'Davis, CA',
    job: 'Student leadership & volunteering',
    description:
      'At #include, I led a team of more than 60 students building websites for nonprofits. I also taught Python workshops with Women in Data and led web development for SacHacks.',
    note:
      'A circle, an arc and a straight edge repeat across the print. Each shape is simple on its own. Their arrangement is what makes the composition work.',
    color: '#db3e1c',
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
    type: title === 'TEALS' ? 'Kinetic mobile' : 'Color study'
  }
}
const community = [
  volunteer(
    'TEALS',
    'Computer science mentoring',
    'Microsoft TEALS volunteer',
    'From Jul 2024',
    'Irvington High School · Fremont, CA',
    'In Balance',
    '#c4381d',
    'I taught AP Computer Science concepts to a class of more than 40 students at Irvington High School. I also mentored students as they broke their own coding projects into problems they could solve.',
    'Each arm carries a different shape. A turn at the top changes how all the pieces below it line up.',
    'https://www.microsoft.com/en-us/teals',
    'Microsoft TEALS'
  ),
  volunteer(
    '#include',
    'Websites for nonprofits',
    'Director of Technology · Front End',
    'Mar 2021 — Jun 2022',
    'UC Davis · Davis, CA',
    'Common Ground',
    '#0e7060',
    'I led more than 60 students building websites for nonprofits. We changed how we planned and delivered projects so teams could publish updates twice as often.',
    'Each arch rests on the one beside it. The open spaces are as important to the composition as the printed shapes.',
    'https://includedavis.com/',
    '#include at Davis'
  ),
  volunteer(
    'Women in Data',
    'Python workshops',
    'Technical Workshops Lead',
    'Jan 2021 — Jun 2022',
    'UC Davis · Davis, CA',
    'A Growing Circle',
    '#b84730',
    'I ran a series of Python and Jupyter workshops. During that time, club membership grew by 85%. I also built a machine learning project using a public dataset.',
    'Small shapes gather in expanding rings. The outermost ring leaves space for the next person.',
    'https://www.womenindata.org/',
    'Women in Data'
  ),
  volunteer(
    'SacHacks',
    'Hackathon web experience',
    'Lead Web Developer',
    'Nov 2020 — Dec 2021',
    'Davis, CA',
    'Relay',
    '#2545a8',
    'I redesigned the hackathon website, added analytics and helped move the codebase to newer frameworks. Participation increased by 45%.',
    'A single ribbon passes between panels, changing direction at every seam. The path continues across the edge of the frame.',
    'https://sachacks-2021.devpost.com/',
    'SacHacks III'
  ),
  volunteer(
    'Lovelace',
    'Inclusive hackathons',
    'Web development · SacHacks',
    'Apr 2021',
    'Davis, CA',
    'Open Invitation',
    '#ad421c',
    'As part of SacHacks, I developed the website for Lovelace, a hackathon created to bring more women and people from underrepresented communities into the event.',
    'Overlapping cut-paper forms surround an open center. Turn toward the companion print to see the pieces in another arrangement.',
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
