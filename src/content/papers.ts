export interface Paper {
  id: string;
  title: string;
  journal: string;
  year: number;
  details: string;
  doi: string;
  authors: string[];
  /** The finding, in words a non-researcher can follow. */
  finding: string;
  /** What the experiment actually was. */
  method: string;
  /** Citation count on the day it was checked. The page asks Crossref for a newer one. */
  citations?: number;
}

export const PAPERS: Paper[] = [
  {
    id: "eye-disease-2026",
    title: "Privacy-aware eye disease diagnosis using federated learning with swin transformer",
    journal: "PeerJ Computer Science",
    year: 2026,
    details: "Volume 12, e3942",
    doi: "10.7717/peerj-cs.3942",
    authors: [
      "Abdul Sami",
      "Mushaf Ali",
      "Fazila Malik",
      "Qazi Waqas Khan",
      "Nadeem Ahmad",
      "Aseel Smerat",
      "Nagwan Abdel Samee",
      "Mona Mamdouh Jamjoom",
    ],
    finding:
      "Five clients trained one eye disease model to 99%+ accuracy without any of them sharing a patient's scan.",
    method:
      "Swin Transformer against MobileNetV2 and EfficientNet-B0, trained with federated learning on the public ODIR-5K eye scans.",
  },
  {
    id: "sarcasm-2024",
    title:
      "Federated Learning for Sarcasm Detection: A Study of Attention-Enhanced BILSTM, GRU, and LSTM Architectures",
    journal: "IEEE Access",
    year: 2024,
    details: "Volume 12, pages 196786–196802",
    doi: "10.1109/ACCESS.2024.3520659",
    authors: [
      "Abdul Sami",
      "Fazila Malik",
      "Qazi Waqas Khan",
      "Nadeem Ahmad",
      "Sajid Shah",
      "Mohammed Elaffendi",
      "Naveed Ahmad",
    ],
    finding:
      "A model learned to spot sarcasm with 98%+ accuracy while the text stayed with the people who wrote it.",
    method:
      "An attention-enhanced BiLSTM, trained with federated learning, beat the GRU and LSTM versions.",
    citations: 10,
  },
];

export function doiUrl(paper: Paper): string {
  return `https://doi.org/${paper.doi}`;
}

export function bibtex(paper: Paper): string {
  return [
    `@article{sami${paper.year}${paper.id.split("-")[0]},`,
    `  title   = {${paper.title}},`,
    `  author  = {${paper.authors.join(" and ")}},`,
    `  journal = {${paper.journal}},`,
    `  year    = {${paper.year}},`,
    `  doi     = {${paper.doi}}`,
    `}`,
  ].join("\n");
}
