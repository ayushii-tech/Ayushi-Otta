export type ExamType = 'theory' | 'practical' | 'online';

export interface ChecklistItem {
  id: string;
  label: string;
  note: string;
  required: boolean;
  isCustom?: boolean;
}

export interface ChecklistCategory {
  id: string;
  title: string;
  items: ChecklistItem[];
}

export interface ExamModeConfig {
  id: ExamType;
  title: string;
  subtitle: string;
  shortDesc: string;
  image: string;
  imageAlt: string;
  highlights: string[];
  prohibitedNote: string;
  categories: ChecklistCategory[];
}

export const HERO_IMAGE = {
  src: '/src/assets/images/hero_exam_desk_1797580247393.jpg',
  alt: 'Organized exam desk kit with admit card, transparent pen pouch, scientific calculator, ruler, and analog watch',
};

export const EXAM_MODES: Record<ExamType, ExamModeConfig> = {
  theory: {
    id: 'theory',
    title: 'Theory Exam',
    subtitle: 'Written Hall Assessment',
    shortDesc:
      'Identity verification, transparent stationery, approved calculators, and exam-hall comfort essentials.',
    image: '/src/assets/images/exam_theory_desk_1797580246899.jpg',
    imageAlt: 'Written theory exam essentials laid out on a stone desk with clipboard, pens, calculator, watch, and hall ticket',
    highlights: ['Admit card & photo ID', 'Spare ballpoint pens', 'Non-smart analog watch'],
    prohibitedNote:
      'Leave smartwatches, mobile phones, programmable calculators, and opaque pencil cases outside the hall.',
    categories: [
      {
        id: 'theory-docs',
        title: 'Documents & Verification',
        items: [
          {
            id: 'theory-admit-card',
            label: 'Printed Admit Card / Hall Ticket',
            note: 'Verify seat number, exam center address, and reporting time.',
            required: true,
          },
          {
            id: 'theory-photo-id',
            label: 'Original Photo ID Card',
            note: 'University student ID plus government ID if required by center rules.',
            required: true,
          },
          {
            id: 'theory-timetable',
            label: 'Exam Room & Schedule Note',
            note: 'Write down building and room number on paper so you do not rely on your phone.',
            required: false,
          },
        ],
      },
      {
        id: 'theory-stationery',
        title: 'Stationery & Writing Kit',
        items: [
          {
            id: 'theory-pens',
            label: '2–3 Blue or Black Ballpoint Pens',
            note: 'Test ink flow before packing; keep identical ink color for the whole booklet.',
            required: true,
          },
          {
            id: 'theory-refills',
            label: 'Spare Ink Refills or Backup Pen',
            note: 'Avoid running dry mid-essay without wasting time asking an invigilator.',
            required: true,
          },
          {
            id: 'theory-pencils',
            label: 'HB Pencils, Eraser & Sharpener',
            note: 'Needed for diagrams, graphs, OMR bubble sheets, and rough margin sketches.',
            required: true,
          },
          {
            id: 'theory-ruler',
            label: 'Transparent 30cm Ruler & Geometry Set',
            note: 'Use a clear plastic pouch or transparent box so inspection takes seconds.',
            required: false,
          },
          {
            id: 'theory-clipboard',
            label: 'Clear Transparent Exam Clipboard',
            note: 'Only plain see-through boards without stickers or printed formulas are permitted.',
            required: false,
          },
        ],
      },
      {
        id: 'theory-aids',
        title: 'Approved Aids & Personal Comfort',
        items: [
          {
            id: 'theory-calculator',
            label: 'Non-Programmable Scientific Calculator',
            note: 'Reset memory and check battery level if your paper permits calculators.',
            required: false,
          },
          {
            id: 'theory-watch',
            label: 'Analog Wristwatch (Non-Smart)',
            note: 'Track section pacing cleanly; smartwatches and fitness bands are confiscated.',
            required: true,
          },
          {
            id: 'theory-water',
            label: 'Clear Water Bottle (Label Removed)',
            note: 'Remove paper or plastic wrappers before entering the examination room.',
            required: true,
          },
          {
            id: 'theory-tissues',
            label: 'Pocket Tissues & Prescription Glasses',
            note: 'Pack spare contact lens drops or eyewear cloth if you study under bright lights.',
            required: false,
          },
        ],
      },
    ],
  },
  practical: {
    id: 'practical',
    title: 'Practical Exam',
    subtitle: 'Laboratory & Viva Session',
    shortDesc:
      'Signed lab records, safety attire, bench instruments, and viva preparation materials.',
    image: '/src/assets/images/exam_practical_lab_1797580248217.jpg',
    imageAlt: 'Laboratory practical exam kit with folded white lab coat, hardcover lab journal, safety glasses, calculator, and steel ruler',
    highlights: ['Signed lab record book', 'Lab coat & closed shoes', 'Bench tools & calculator'],
    prohibitedNote:
      'Do not enter wet or engineering labs in open-toe sandals, loose sleeves, or without verified lab safety gear.',
    categories: [
      {
        id: 'practical-records',
        title: 'Records & Identity',
        items: [
          {
            id: 'practical-journal',
            label: 'Certified Practical Record / Lab Journal',
            note: 'Confirm all experiment dates, index entries, and faculty signatures are complete.',
            required: true,
          },
          {
            id: 'practical-id',
            label: 'Hall Ticket & Student ID Card',
            note: 'Keep both ready for external examiner attendance sign-off.',
            required: true,
          },
          {
            id: 'practical-manual',
            label: 'Lab Manual or Observation Notebook',
            note: 'Check if reference manuals or circuit pinout sheets are allowed at your bench.',
            required: false,
          },
          {
            id: 'practical-viva',
            label: 'Project Report / Viva Summary Sheet',
            note: 'Pack printed deliverables or team project sheets if your lab includes a viva.',
            required: false,
          },
        ],
      },
      {
        id: 'practical-safety',
        title: 'Lab Attire & Safety Gear',
        items: [
          {
            id: 'practical-coat',
            label: 'Clean Cotton Lab Coat / Apron',
            note: 'Required for entry in chemistry, biology, and workshop practical halls.',
            required: true,
          },
          {
            id: 'practical-shoes',
            label: 'Closed-Toe Non-Slip Shoes',
            note: 'Mandatory safety footwear; sandals and heels are typically barred from benches.',
            required: true,
          },
          {
            id: 'practical-goggles',
            label: 'Safety Goggles & Hair Tie',
            note: 'Tie back long hair and keep protective eyewear scratch-free and clean.',
            required: false,
          },
          {
            id: 'practical-kit',
            label: 'Subject Kit (Dissection / Breadboard / Vernier)',
            note: 'Inspect wires, blades, or multimeter leads the night before so nothing is faulty.',
            required: false,
          },
        ],
      },
      {
        id: 'practical-tools',
        title: 'Recording & Computation',
        items: [
          {
            id: 'practical-pens',
            label: 'Pens, Sharp Pencils & Eraser',
            note: 'Use sharp pencils for circuit diagrams, apparatus sketches, and plotted curves.',
            required: true,
          },
          {
            id: 'practical-graphs',
            label: 'Graph Sheets & Stainless Ruler',
            note: 'Carry extra millimeter graph paper and a French curve if plotting readings.',
            required: false,
          },
          {
            id: 'practical-calculator',
            label: 'Scientific Calculator',
            note: 'Essential for rapid error-percentage, titration, or statistical calculations.',
            required: true,
          },
          {
            id: 'practical-towel',
            label: 'Small Hand Towel & Clear Water Bottle',
            note: 'Keep a clean cloth for bench spills and leave water outside wet-lab zones.',
            required: false,
          },
        ],
      },
    ],
  },
  online: {
    id: 'online',
    title: 'Online Exam',
    subtitle: 'Proctored Remote Assessment',
    shortDesc:
      'Power stability, tested webcam and audio, network redundancy, and compliant desk setup.',
    image: '/src/assets/images/exam_online_setup_1797580248074.jpg',
    imageAlt: 'Tidy remote online exam workspace with laptop, external webcam, coiled charger, blank notepad, pen, and water glass',
    highlights: ['Charged laptop & adapter', 'Hotspot network backup', 'Proctor check & ID card'],
    prohibitedNote:
      'Clear secondary monitors, reference notes, headphones (unless approved), and background clutter before webcam scan.',
    categories: [
      {
        id: 'online-hardware',
        title: 'Hardware & Power Readiness',
        items: [
          {
            id: 'online-laptop',
            label: 'Laptop Charged to 100%',
            note: 'Keep battery full so sudden power dips never shut down your exam session.',
            required: true,
          },
          {
            id: 'online-charger',
            label: 'Power Adapter & Extension Cord Plugged In',
            note: 'Stay connected to AC power throughout the exam window.',
            required: true,
          },
          {
            id: 'online-webcam',
            label: 'Working Webcam & Microphone Tested',
            note: 'Run a 10-second camera/audio preview before opening the exam portal.',
            required: true,
          },
          {
            id: 'online-mouse',
            label: 'Wired Mouse & Backup Keyboard Check',
            note: 'Replace wireless batteries or switch to wired peripherals to avoid dropouts.',
            required: false,
          },
        ],
      },
      {
        id: 'online-network',
        title: 'Network & Software Environment',
        items: [
          {
            id: 'online-wifi',
            label: 'Stable Wi-Fi + Mobile Hotspot Ready',
            note: 'Enable phone hotspot standby (with phone placed out of reach if required).',
            required: true,
          },
          {
            id: 'online-browser',
            label: 'Proctoring / Lockdown Browser Updated',
            note: 'Install updates, grant camera/screen permissions, and reboot 30 minutes early.',
            required: true,
          },
          {
            id: 'online-notifications',
            label: 'Do Not Disturb Enabled & Extra Tabs Closed',
            note: 'Close messaging apps, cloud sync popups, and background downloads.',
            required: true,
          },
          {
            id: 'online-lighting',
            label: 'Front-Facing Desk Lighting & Quiet Room',
            note: 'Avoid bright windows directly behind you so the proctor clearly sees your face.',
            required: false,
          },
        ],
      },
      {
        id: 'online-desk',
        title: 'Desk & Verification Essentials',
        items: [
          {
            id: 'online-id',
            label: 'Original Photo ID for Webcam Scan',
            note: 'Keep ID right beside your keyboard for pre-exam identity verification.',
            required: true,
          },
          {
            id: 'online-rough-sheets',
            label: 'Blank Rough Sheets (If Allowed)',
            note: 'Confirm your exam rules allow scratch paper; show both blank sides to the webcam.',
            required: false,
          },
          {
            id: 'online-pen',
            label: 'Working Pen or Pencil for Rough Work',
            note: 'Keep a single pen on the cleared desk surface.',
            required: false,
          },
          {
            id: 'online-water',
            label: 'Water Glass or Clear Bottle',
            note: 'Place away from your laptop keyboard to prevent accidental spills.',
            required: true,
          },
        ],
      },
    ],
  },
};

export const EXAM_MODE_ORDER: ExamType[] = ['theory', 'practical', 'online'];
