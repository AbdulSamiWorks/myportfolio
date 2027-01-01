/**
 * Three students answer a test while the connection comes and goes. It works like the
 * real Exam Room: an answer is saved on the phone first, and the phone keeps that copy
 * until the server says it has it. What gets lost on the way is simply sent again.
 * Plain logic, tested in offlineExam.test.ts.
 */
export const PHONES = 3;
export const QUESTIONS = 8;
/** One way over the bridge, in milliseconds. A phone with a pile to send hurries. */
export const TRIP = 950;
const HURRY = 480;
/** A card that was on the bridge when it broke falls this long. */
export const FALL = 750;
/** When the test is over, everything stays for a moment before the next one starts. */
const BREAK = 4200;
const PAUSE = { shortest: 1100, longest: 2300 } as const;

/** A card on its way: the answer going over, or the server's "got it" coming back. */
export interface Trip {
  answer: number;
  way: "there" | "back";
  /** How long this trip takes, and what is left of it. */
  long: number;
  left: number;
}

export interface Phone {
  answered: number;
  /** Answers the server has confirmed. The phone may forget these. */
  confirmed: number;
  trip: Trip | null;
  nextAnswerIn: number;
}

export interface Falling {
  phone: number;
  way: Trip["way"];
  /** How far along the way it was, from 0 to 1. */
  at: number;
  left: number;
}

export class OfflineExam {
  clock = 0;
  online = true;
  phones: Phone[] = [];
  /** What the server has from each phone. */
  saved: Set<number>[] = [];
  falling: Falling[] = [];
  /** Answers that came twice, because the server's "got it" was lost. They count once. */
  repeats = 0;
  private overFor = 0;
  private readonly random: () => number;

  constructor(random: () => number = Math.random) {
    this.random = random;
    this.begin();
  }

  private begin(): void {
    this.phones = Array.from({ length: PHONES }, (_, phone) => ({
      answered: 0,
      confirmed: 0,
      trip: null,
      nextAnswerIn: 500 + phone * 480,
    }));
    this.saved = this.phones.map(() => new Set());
    this.overFor = 0;
  }

  /** The visitor pulls the plug, or puts it back in. */
  connect(online: boolean): void {
    this.online = online;
    if (online) return;
    this.phones.forEach((phone, index) => {
      if (!phone.trip) return;
      this.falling.push({ phone: index, way: phone.trip.way, at: 1 - phone.trip.left / phone.trip.long, left: FALL });
      phone.trip = null;
    });
  }

  step(passed: number): void {
    this.clock += passed;
    for (const card of this.falling) card.left -= passed;
    this.falling = this.falling.filter(({ left }) => left > 0);

    this.phones.forEach((phone, index) => {
      this.write(phone, passed);
      this.travel(phone, index, passed);
      if (this.online && !phone.trip && phone.confirmed < phone.answered) {
        // Always the oldest answer first, so they arrive in order.
        const long = phone.answered - phone.confirmed > 1 ? HURRY : TRIP;
        phone.trip = { answer: phone.confirmed, way: "there", long, left: long };
      }
    });

    if (this.phones.some(({ confirmed }) => confirmed < QUESTIONS)) return;
    this.overFor += passed;
    if (this.overFor > BREAK) this.begin();
  }

  /** Students go on answering. Whether there is a connection makes no difference to them. */
  private write(phone: Phone, passed: number): void {
    if (phone.answered >= QUESTIONS) return;
    phone.nextAnswerIn -= passed;
    if (phone.nextAnswerIn > 0) return;
    phone.answered++;
    phone.nextAnswerIn = PAUSE.shortest + this.random() * (PAUSE.longest - PAUSE.shortest);
  }

  private travel(phone: Phone, index: number, passed: number): void {
    const { trip } = phone;
    if (!trip) return;
    trip.left -= passed;
    if (trip.left > 0) return;
    if (trip.way === "there") {
      if (this.saved[index].has(trip.answer)) this.repeats++;
      this.saved[index].add(trip.answer);
      phone.trip = { ...trip, way: "back", left: trip.long };
    } else {
      phone.confirmed = trip.answer + 1;
      phone.trip = null;
    }
  }

  get answered(): number {
    return this.phones.reduce((sum, phone) => sum + phone.answered, 0);
  }

  get onServer(): number {
    return this.saved.reduce((sum, answers) => sum + answers.size, 0);
  }

  /** Every phone is done and the server has everything. */
  get over(): boolean {
    return this.overFor > 0;
  }
}
