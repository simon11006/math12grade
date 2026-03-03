/**
 * problem_generator.js
 * 초등학교 1~2학년 수학 문제 랜덤 생성기
 * 사용법: generateProblem(unitId) → { unitId, question, choices, answer, explanation }
 */

// ─────────────────────────────────────────
//  단원 메뉴 데이터
// ─────────────────────────────────────────
const UNIT_MENU = {
  1: {
    label: "1학년",
    semesters: [
      {
        label: "1학기",
        units: [
          { id: "1-1-1", name: "9까지의 수" },
          { id: "1-1-3", name: "모으기와 가르기, 9 이하의 덧셈과 뺄셈" },
          { id: "1-1-5", name: "50까지의 수" },
        ],
      },
      {
        label: "2학기",
        units: [
          { id: "1-2-1", name: "100까지의 수" },
          { id: "1-2-2", name: "세 수의 덧셈·뺄셈, 10 만들기" },
          { id: "1-2-4", name: "받아올림·받아내림 없는 두 자리 ± 한 자리" },
          { id: "1-2-6", name: "받아올림·받아내림 없는 두 자리 ± 두 자리" },
        ],
      },
    ],
  },
  2: {
    label: "2학년",
    semesters: [
      {
        label: "1학기",
        units: [
          { id: "2-1-1", name: "세 자리 수" },
          { id: "2-1-3", name: "받아올림·받아내림 있는 두 자리 수 덧셈·뺄셈" },
          { id: "2-1-6", name: "곱셈의 기초 (묶어 세기, 몇의 배)" },
        ],
      },
      {
        label: "2학기",
        units: [
          { id: "2-2-1", name: "네 자리 수" },
          { id: "2-2-2", name: "곱셈구구" },
        ],
      },
    ],
  },
};

// ─────────────────────────────────────────
//  유틸리티
// ─────────────────────────────────────────

/** min 이상 max 이하의 정수 랜덤 반환 */
function rand(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

/** 배열을 섞어서 새 배열 반환 (Fisher-Yates) */
function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/**
 * 숫자 정답을 받아 4개의 선지를 생성한다.
 * @param {number} answer - 정답 숫자
 * @param {number[]} deltas - 오답 생성에 쓸 후보 delta 목록
 * @param {number} min - 선지 최솟값
 * @param {number} max - 선지 최댓값
 * @returns {string[]} 오름차순으로 정렬된 4개의 선지 (문자열)
 */
function makeChoices(answer, deltas, min, max) {
  const set = new Set([answer]);

  // 주어진 delta 후보를 섞어서 3개 오답 채우기
  for (const d of shuffle([...deltas])) {
    if (set.size >= 4) break;
    const v = answer + d;
    if (v !== answer && v >= min && v <= max) set.add(v);
  }

  // 여전히 부족하면 min부터 순차 탐색
  for (let v = min; v <= max && set.size < 4; v++) {
    if (!set.has(v)) set.add(v);
  }

  return [...set].sort((a, b) => a - b).map(String);
}

// 기본 delta: ±1, ±2, ±3
const DELTAS_SMALL = [-1, 1, -2, 2, -3, 3];
const DELTAS_TEN   = [-1, 1, -2, 2, -10, 10];
const DELTAS_HUND  = [-1, 1, -10, 10, -100, 100];

// ─────────────────────────────────────────
//  한국어 숫자 읽기 헬퍼
// ─────────────────────────────────────────

const SINO = ["영", "일", "이", "삼", "사", "오", "육", "칠", "팔", "구"];

const NATIVE_TENS = ["", "열", "스물", "서른", "마흔", "쉰", "예순", "일흔", "여든", "아흔"];
const NATIVE_ONES = ["", "하나", "둘", "셋", "넷", "다섯", "여섯", "일곱", "여덟", "아홉"];

/** 1~9 한자어(일이삼...) 읽기 */
function sinoReadUnit(n) {
  return SINO[n]; // n: 1~9
}

/** 1~100 순우리말 읽기 (열, 스물...) */
function nativeRead(n) {
  if (n === 100) return "백";
  const tens = Math.floor(n / 10);
  const ones = n % 10;
  if (tens === 0) return NATIVE_ONES[ones];
  if (ones === 0) return NATIVE_TENS[tens];
  return NATIVE_TENS[tens] + NATIVE_ONES[ones];
}

/** 3자리 이하 한자어 읽기 (삼백오십삼 등) */
function sinoRead3(n) {
  if (n <= 0) return "";
  const h = Math.floor(n / 100);
  const t = Math.floor((n % 100) / 10);
  const o = n % 10;
  let r = "";
  if (h > 0) r += (h === 1 ? "백" : SINO[h] + "백");
  if (t > 0) r += (t === 1 ? "십" : SINO[t] + "십");
  if (o > 0) r += SINO[o];
  return r || "영";
}

/** 4자리 한자어 읽기 (이천삼백사십오 등) */
function sinoRead4(n) {
  const th = Math.floor(n / 1000);
  const rest = n % 1000;
  let r = "";
  if (th > 0) r += (th === 1 ? "천" : SINO[th] + "천");
  if (rest > 0) r += sinoRead3(rest);
  return r || "영";
}

/** 수 읽기 문제용 오답 한글 선지 생성 (인접 숫자들) */
function makeReadingChoices(n, readFn, min, max, step = 1) {
  const answer = readFn(n);
  const candidates = [];
  for (const d of [-step * 2, -step, step, step * 2, -step * 3, step * 3]) {
    const v = n + d;
    if (v >= min && v <= max) {
      const r = readFn(v);
      if (r !== answer && !candidates.includes(r)) candidates.push(r);
    }
  }
  const wrong = shuffle(candidates).slice(0, 3);
  // 부족하면 더 멀리서 보충
  for (let extra = step * 4; wrong.length < 3 && extra <= step * 20; extra += step) {
    const v = n + extra;
    if (v >= min && v <= max) {
      const r = readFn(v);
      if (r !== answer && !wrong.includes(r)) wrong.push(r);
    }
    const v2 = n - extra;
    if (v2 >= min && v2 <= max && wrong.length < 3) {
      const r = readFn(v2);
      if (r !== answer && !wrong.includes(r)) wrong.push(r);
    }
  }
  return shuffle([answer, ...wrong.slice(0, 3)]);
}

// ─────────────────────────────────────────
//  단원별 문제 생성기
// ─────────────────────────────────────────
const generators = {

  // ══════════════════════════════
  //  1-1-1: 9까지의 수
  // ══════════════════════════════
  "1-1-1"() {
    const ORDINALS = ["", "첫째", "둘째", "셋째", "넷째", "다섯째", "여섯째", "일곱째", "여덟째", "아홉째"];
    const type = rand(0, 4);

    // 수 읽기 (한자어)
    if (type === 0) {
      const n = rand(1, 9);
      const choices = makeReadingChoices(n, sinoReadUnit, 1, 9);
      return {
        unitId: "1-1-1",
        question: `${n}을 바르게 읽은 것은?`,
        choices,
        answer: sinoReadUnit(n),
        explanation: `${n}은 '${sinoReadUnit(n)}'라고 읽어요.`,
      };
    }

    // 수 세기 (순우리말)
    if (type === 1) {
      const n = rand(1, 9);
      const circles = "○ ".repeat(n).trim();
      const nativeWord = NATIVE_ONES[n];
      const choices = makeChoices(n, DELTAS_SMALL, 1, 9);
      return {
        unitId: "1-1-1",
        question: `${circles}\n\n모두 몇 개인가요?`,
        choices,
        answer: String(n),
        explanation: `${circles} 은/는 모두 ${nativeWord} 개이므로 숫자 '${n}'이에요.`,
      };
    }

    // 1 큰 수
    if (type === 2) {
      const n = rand(1, 8);
      const answer = n + 1;
      return {
        unitId: "1-1-1",
        question: `${n}보다 1 큰 수는?`,
        choices: makeChoices(answer, DELTAS_SMALL, 1, 9),
        answer: String(answer),
        explanation: `${n}보다 1 큰 수는 ${answer}이에요.`,
      };
    }

    // 1 작은 수
    if (type === 3) {
      const n = rand(2, 9);
      const answer = n - 1;
      return {
        unitId: "1-1-1",
        question: `${n}보다 1 작은 수는?`,
        choices: makeChoices(answer, DELTAS_SMALL, 1, 9),
        answer: String(answer),
        explanation: `${n}보다 1 작은 수는 ${answer}이에요.`,
      };
    }

    // 순서 (앞에서 N번째)
    const total = rand(5, 9);
    const pos = rand(1, total);
    return {
      unitId: "1-1-1",
      question: `1부터 ${total}까지 수 중 앞에서 ${ORDINALS[pos]} 수는?`,
      choices: makeChoices(pos, DELTAS_SMALL, 1, total),
      answer: String(pos),
      explanation: `앞에서 ${ORDINALS[pos]}는 ${pos}이에요.`,
    };
  },

  // ══════════════════════════════
  //  1-1-3: 모으기와 가르기, 9 이하의 덧셈과 뺄셈
  // ══════════════════════════════
  "1-1-3"() {
    const type = rand(0, 4);

    // 모으기
    if (type === 0) {
      const a = rand(1, 8);
      const b = rand(1, 9 - a);
      const answer = a + b;
      return {
        unitId: "1-1-3",
        question: `${a}과 ${b}를 모으면 얼마인가요?`,
        choices: makeChoices(answer, DELTAS_SMALL, 1, 9),
        answer: String(answer),
        explanation: `${a}과 ${b}를 모으면 ${answer}이에요.`,
      };
    }

    // 가르기
    if (type === 1) {
      const total = rand(3, 9);
      const a = rand(1, total - 1);
      const b = total - a;
      return {
        unitId: "1-1-3",
        question: `${total}을 ${a}과 얼마로 가를 수 있나요?`,
        choices: makeChoices(b, DELTAS_SMALL, 1, 9),
        answer: String(b),
        explanation: `${total} = ${a} + ${b}이에요.`,
      };
    }

    // 덧셈
    if (type === 2) {
      const a = rand(1, 8);
      const b = rand(1, 9 - a);
      const answer = a + b;
      return {
        unitId: "1-1-3",
        question: `${a} + ${b} = □`,
        choices: makeChoices(answer, DELTAS_SMALL, 1, 9),
        answer: String(answer),
        explanation: `${a} + ${b} = ${answer}이에요.`,
      };
    }

    // 뺄셈
    if (type === 3) {
      const a = rand(2, 9);
      const b = rand(1, a - 1);
      const answer = a - b;
      return {
        unitId: "1-1-3",
        question: `${a} - ${b} = □`,
        choices: makeChoices(answer, DELTAS_SMALL, 1, 9),
        answer: String(answer),
        explanation: `${a} - ${b} = ${answer}이에요.`,
      };
    }

    // 0 포함 덧셈
    const n = rand(1, 9);
    const question = Math.random() < 0.5 ? `${n} + 0 = □` : `0 + ${n} = □`;
    return {
      unitId: "1-1-3",
      question,
      choices: makeChoices(n, DELTAS_SMALL, 0, 9),
      answer: String(n),
      explanation: `어떤 수에 0을 더하면 그 수 그대로 ${n}이에요.`,
    };
  },

  // ══════════════════════════════
  //  1-1-5: 50까지의 수
  // ══════════════════════════════
  "1-1-5"() {
    const type = rand(0, 4);

    // 묶음 세기
    if (type === 0) {
      const bundles = rand(1, 5);
      const answer = bundles * 10;
      return {
        unitId: "1-1-5",
        question: `10개씩 ${bundles}묶음은 몇인가요?`,
        choices: makeChoices(answer, [-20, -10, 10, 20], 10, 50),
        answer: String(answer),
        explanation: `10 × ${bundles} = ${answer}이에요.`,
      };
    }

    // 수 읽기
    if (type === 1) {
      const n = rand(11, 50);
      return {
        unitId: "1-1-5",
        question: `${n}을 바르게 읽은 것은?`,
        choices: makeReadingChoices(n, nativeRead, 11, 50),
        answer: nativeRead(n),
        explanation: `${n}은 '${nativeRead(n)}'라고 읽어요.`,
      };
    }

    // 크기 비교
    if (type === 2) {
      let a = rand(11, 49), b = rand(11, 50);
      while (a === b) b = rand(11, 50);
      const answer = Math.max(a, b);
      const smaller = Math.min(a, b);
      const diff = answer - smaller;
      // makeChoices는 answer를 항상 포함 보장 + 작은 수도 오답에 포함
      const choices = makeChoices(answer, shuffle([-diff, -1, 1, -2, 2, -10, 10]), 11, 50);
      return {
        unitId: "1-1-5",
        question: `${a}과 ${b} 중 더 큰 수는?`,
        choices,
        answer: String(answer),
        explanation: `${a}과 ${b} 중 더 큰 수는 ${answer}이에요.`,
      };
    }

    // 1 큰 수
    if (type === 3) {
      const n = rand(11, 49);
      return {
        unitId: "1-1-5",
        question: `${n}보다 1 큰 수는?`,
        choices: makeChoices(n + 1, DELTAS_SMALL, 11, 50),
        answer: String(n + 1),
        explanation: `${n}보다 1 큰 수는 ${n + 1}이에요.`,
      };
    }

    // 1 작은 수
    const n = rand(12, 50);
    return {
      unitId: "1-1-5",
      question: `${n}보다 1 작은 수는?`,
      choices: makeChoices(n - 1, DELTAS_SMALL, 11, 50),
      answer: String(n - 1),
      explanation: `${n}보다 1 작은 수는 ${n - 1}이에요.`,
    };
  },

  // ══════════════════════════════
  //  1-2-1: 100까지의 수
  // ══════════════════════════════
  "1-2-1"() {
    const type = rand(0, 4);

    // 묶음 세기
    if (type === 0) {
      const bundles = rand(6, 10);
      const answer = bundles * 10;
      return {
        unitId: "1-2-1",
        question: `10개씩 ${bundles}묶음은 몇인가요?`,
        choices: makeChoices(answer, [-20, -10, 10, 20], 60, 100),
        answer: String(answer),
        explanation: `10 × ${bundles} = ${answer}이에요.`,
      };
    }

    // 수 읽기
    if (type === 1) {
      const n = rand(61, 100);
      const readFn = (v) => (v === 100 ? "백" : nativeRead(v));
      return {
        unitId: "1-2-1",
        question: `${n}을 바르게 읽은 것은?`,
        choices: makeReadingChoices(n, readFn, 61, 100),
        answer: readFn(n),
        explanation: `${n}은 '${readFn(n)}'라고 읽어요.`,
      };
    }

    // 크기 비교
    if (type === 2) {
      let a = rand(61, 99), b = rand(61, 100);
      while (a === b) b = rand(61, 100);
      const answer = Math.max(a, b);
      const smaller = Math.min(a, b);
      const diff = answer - smaller;
      // makeChoices는 answer를 항상 포함 보장 + 작은 수도 오답에 포함
      const choices = makeChoices(answer, shuffle([-diff, -1, 1, -2, 2, -10, 10]), 61, 100);
      return {
        unitId: "1-2-1",
        question: `${a}과 ${b} 중 더 큰 수는?`,
        choices,
        answer: String(answer),
        explanation: `${a}과 ${b} 중 더 큰 수는 ${answer}이에요.`,
      };
    }

    // 1 큰 수
    if (type === 3) {
      const n = rand(61, 99);
      return {
        unitId: "1-2-1",
        question: `${n}보다 1 큰 수는?`,
        choices: makeChoices(n + 1, DELTAS_SMALL, 61, 100),
        answer: String(n + 1),
        explanation: `${n}보다 1 큰 수는 ${n + 1}이에요.`,
      };
    }

    // 1 작은 수
    const n = rand(62, 100);
    return {
      unitId: "1-2-1",
      question: `${n}보다 1 작은 수는?`,
      choices: makeChoices(n - 1, DELTAS_SMALL, 61, 100),
      answer: String(n - 1),
      explanation: `${n}보다 1 작은 수는 ${n - 1}이에요.`,
    };
  },

  // ══════════════════════════════
  //  1-2-2: 세 수의 덧셈·뺄셈, 10 만들기
  // ══════════════════════════════
  "1-2-2"() {
    const type = rand(0, 3);

    // 세 수 덧셈 (합 ≤ 9)
    if (type === 0) {
      let a, b, c;
      do {
        a = rand(1, 4); b = rand(1, 4); c = rand(1, 4);
      } while (a + b + c > 9);
      const answer = a + b + c;
      return {
        unitId: "1-2-2",
        question: `${a} + ${b} + ${c} = □`,
        choices: makeChoices(answer, DELTAS_SMALL, 1, 9),
        answer: String(answer),
        explanation: `${a} + ${b} + ${c} = ${answer}이에요.`,
      };
    }

    // 세 수 뺄셈 (결과 ≥ 1)
    if (type === 1) {
      const b = rand(1, 3), c = rand(1, 3);
      const a = rand(b + c + 1, 9);
      const answer = a - b - c;
      return {
        unitId: "1-2-2",
        question: `${a} - ${b} - ${c} = □`,
        choices: makeChoices(answer, DELTAS_SMALL, 1, 9),
        answer: String(answer),
        explanation: `${a} - ${b} - ${c} = ${answer}이에요.`,
      };
    }

    // 10 만들기: A + □ = 10
    if (type === 2) {
      const a = rand(1, 9);
      const answer = 10 - a;
      return {
        unitId: "1-2-2",
        question: `${a} + □ = 10`,
        choices: makeChoices(answer, DELTAS_SMALL, 1, 9),
        answer: String(answer),
        explanation: `${a} + ${answer} = 10이에요.`,
      };
    }

    // 10에서 빼기
    const a = rand(1, 9);
    const answer = 10 - a;
    return {
      unitId: "1-2-2",
      question: `10 - ${a} = □`,
      choices: makeChoices(answer, DELTAS_SMALL, 1, 9),
      answer: String(answer),
      explanation: `10 - ${a} = ${answer}이에요.`,
    };
  },

  // ══════════════════════════════
  //  1-2-4: 두 자리 ± 한 자리 (받아올림/내림 포함)
  // ══════════════════════════════
  "1-2-4"() {
    const isAdd = Math.random() < 0.5;

    // 받아올림 없는 덧셈: 일의 자리 합 ≤ 9
    if (isAdd) {
      const aOnes = rand(0, 8);
      const aTens = rand(1, 9);
      const a = aTens * 10 + aOnes;
      const b = rand(1, 9 - aOnes);
      const answer = a + b;
      return {
        unitId: "1-2-4",
        question: `${a} + ${b} = □`,
        choices: makeChoices(answer, DELTAS_SMALL, 11, 99),
        answer: String(answer),
        explanation: `${a} + ${b} = ${answer}이에요.`,
      };
    }

    // 받아내림 없는 뺄셈: aOnes ≥ b
    const aOnes = rand(1, 9);
    const aTens = rand(1, 9);
    const a = aTens * 10 + aOnes;
    const b = rand(1, aOnes);
    const answer = a - b;
    return {
      unitId: "1-2-4",
      question: `${a} - ${b} = □`,
      choices: makeChoices(answer, DELTAS_SMALL, 10, 99),
      answer: String(answer),
      explanation: `${a} - ${b} = ${answer}이에요.`,
    };
  },

  // ══════════════════════════════
  //  1-2-6: 두 자리 ± 두 자리 (받아올림/내림 없음)
  // ══════════════════════════════
  "1-2-6"() {
    const isAdd = Math.random() < 0.5;

    if (isAdd) {
      // 받아올림 없음: 각 자리 합 ≤ 9
      let a, b;
      do {
        const aTens = rand(1, 8), aOnes = rand(0, 9);
        const bTens = rand(1, 9 - aTens), bOnes = rand(0, 9 - aOnes);
        a = aTens * 10 + aOnes;
        b = bTens * 10 + bOnes;
      } while (b < 10 || a + b > 99);
      const answer = a + b;
      return {
        unitId: "1-2-6",
        question: `${a} + ${b} = □`,
        choices: makeChoices(answer, DELTAS_SMALL, 11, 99),
        answer: String(answer),
        explanation: `${a} + ${b} = ${answer}이에요.`,
      };
    }

    // 받아내림 없음: aOnes ≥ bOnes, aTens > bTens
    let a, b;
    do {
      const bTens = rand(1, 7);
      const aTens = rand(bTens + 1, 9);
      const bOnes = rand(0, 9);
      const aOnes = rand(bOnes, 9);
      a = aTens * 10 + aOnes;
      b = bTens * 10 + bOnes;
    } while (b < 10 || a - b < 10);
    const answer = a - b;
    return {
      unitId: "1-2-6",
      question: `${a} - ${b} = □`,
      choices: makeChoices(answer, DELTAS_SMALL, 10, 99),
      answer: String(answer),
      explanation: `${a} - ${b} = ${answer}이에요.`,
    };
  },

  // ══════════════════════════════
  //  2-1-1: 세 자리 수
  // ══════════════════════════════
  "2-1-1"() {
    const type = rand(0, 3);

    // 수 읽기
    if (type === 0) {
      const n = rand(101, 999);
      return {
        unitId: "2-1-1",
        question: `${n}을 바르게 읽은 것은?`,
        choices: makeReadingChoices(n, sinoRead3, 101, 999, 1),
        answer: sinoRead3(n),
        explanation: `${n}은 '${sinoRead3(n)}'라고 읽어요.`,
      };
    }

    // 자리값 (백/십/일의 자리 숫자)
    if (type === 1) {
      const n = rand(100, 999);
      const places = [
        { name: "백의 자리", value: Math.floor(n / 100) },
        { name: "십의 자리", value: Math.floor((n % 100) / 10) },
        { name: "일의 자리", value: n % 10 },
      ];
      const p = places[rand(0, 2)];
      return {
        unitId: "2-1-1",
        question: `${n}에서 ${p.name} 숫자는?`,
        choices: makeChoices(p.value, [-2, -1, 1, 2, -3, 3], 0, 9),
        answer: String(p.value),
        explanation: `${n}의 ${p.name}는 ${p.value}이에요.`,
      };
    }

    // 크기 비교
    if (type === 2) {
      let a = rand(100, 999), b = rand(100, 999);
      while (a === b) b = rand(100, 999);
      const answer = Math.max(a, b);
      const set = new Set([answer, Math.min(a, b)]);
      for (const d of shuffle(DELTAS_HUND)) {
        if (set.size >= 4) break;
        const v = answer + d;
        if (v >= 100 && v <= 999) set.add(v);
      }
      return {
        unitId: "2-1-1",
        question: `${a}과 ${b} 중 더 큰 수는?`,
        choices: [...set].sort((x, y) => x - y).slice(0, 4).map(String),
        answer: String(answer),
        explanation: `${a}과 ${b} 중 더 큰 수는 ${answer}이에요.`,
      };
    }

    // 자릿값 구성: 100이 A개, 10이 B개, 1이 C개
    const h = rand(1, 9), t = rand(0, 9), o = rand(0, 9);
    const answer = h * 100 + t * 10 + o;
    return {
      unitId: "2-1-1",
      question: `100이 ${h}개, 10이 ${t}개, 1이 ${o}개인 수는?`,
      choices: makeChoices(answer, [-1, 1, -10, 10, -100, 100], 100, 999),
      answer: String(answer),
      explanation: `${h}×100 + ${t}×10 + ${o} = ${answer}이에요.`,
    };
  },

  // ══════════════════════════════
  //  2-1-3: 받아올림/내림 있는 두 자리 덧셈·뺄셈
  // ══════════════════════════════
  "2-1-3"() {
    const isAdd = Math.random() < 0.5;

    if (isAdd) {
      // 받아올림: 일의 자리 합 ≥ 10
      let a, b, answer;
      do {
        const aOnes = rand(2, 9);
        const aTens = rand(1, 7);
        a = aTens * 10 + aOnes;
        b = rand(10, 10 * (9 - aTens) - 1);
        answer = a + b;
      } while ((a % 10) + (b % 10) < 10 || b < 10 || answer > 99);
      return {
        unitId: "2-1-3",
        question: `${a} + ${b} = □`,
        choices: makeChoices(answer, DELTAS_SMALL, 20, 99),
        answer: String(answer),
        explanation: `${a} + ${b} = ${answer}이에요.`,
      };
    }

    // 받아내림: 일의 자리 빼기 불가 (bOnes > aOnes)
    let a, b, answer;
    do {
      const aOnes = rand(0, 7);
      const bOnes = rand(aOnes + 1, 9);
      const bTens = rand(1, 7);
      const aTens = rand(bTens + 1, 9);
      a = aTens * 10 + aOnes;
      b = bTens * 10 + bOnes;
      answer = a - b;
    } while (answer < 1 || b < 10);
    return {
      unitId: "2-1-3",
      question: `${a} - ${b} = □`,
      choices: makeChoices(answer, DELTAS_SMALL, 1, 99),
      answer: String(answer),
      explanation: `${a} - ${b} = ${answer}이에요.`,
    };
  },

  // ══════════════════════════════
  //  2-1-6: 곱셈의 기초 (묶어 세기, 몇의 배)
  // ══════════════════════════════
  "2-1-6"() {
    const type = rand(0, 3);
    const a = rand(2, 5), b = rand(2, 5);

    // 묶어 세기
    if (type === 0) {
      const answer = a * b;
      return {
        unitId: "2-1-6",
        question: `${a}씩 ${b}묶음은 모두 몇인가요?`,
        choices: makeChoices(answer, DELTAS_SMALL, 1, 25),
        answer: String(answer),
        explanation: `${a} × ${b} = ${answer}이에요.`,
      };
    }

    // 몇의 배
    if (type === 1) {
      const answer = a * b;
      return {
        unitId: "2-1-6",
        question: `${a}의 ${b}배는 얼마인가요?`,
        choices: makeChoices(answer, DELTAS_SMALL, 1, 25),
        answer: String(answer),
        explanation: `${a}의 ${b}배 = ${a} × ${b} = ${answer}이에요.`,
      };
    }

    // 곱셈식
    if (type === 2) {
      const answer = a * b;
      return {
        unitId: "2-1-6",
        question: `${a} × ${b} = □`,
        choices: makeChoices(answer, DELTAS_SMALL, 1, 25),
        answer: String(answer),
        explanation: `${a} × ${b} = ${answer}이에요.`,
      };
    }

    // 역방향: □ × B = C
    const c = a * b;
    return {
      unitId: "2-1-6",
      question: `□ × ${b} = ${c},  □는 얼마인가요?`,
      choices: makeChoices(a, [-2, -1, 1, 2], 1, 9),
      answer: String(a),
      explanation: `${a} × ${b} = ${c}이에요.`,
    };
  },

  // ══════════════════════════════
  //  2-2-1: 네 자리 수
  // ══════════════════════════════
  "2-2-1"() {
    const type = rand(0, 3);

    // 수 읽기
    if (type === 0) {
      const n = rand(1001, 9999);
      return {
        unitId: "2-2-1",
        question: `${n}을 바르게 읽은 것은?`,
        choices: makeReadingChoices(n, sinoRead4, 1001, 9999, 1),
        answer: sinoRead4(n),
        explanation: `${n}은 '${sinoRead4(n)}'라고 읽어요.`,
      };
    }

    // 자리값
    if (type === 1) {
      const n = rand(1000, 9999);
      const places = [
        { name: "천의 자리", value: Math.floor(n / 1000) },
        { name: "백의 자리", value: Math.floor((n % 1000) / 100) },
        { name: "십의 자리", value: Math.floor((n % 100) / 10) },
        { name: "일의 자리", value: n % 10 },
      ];
      const p = places[rand(0, 3)];
      return {
        unitId: "2-2-1",
        question: `${n}에서 ${p.name} 숫자는?`,
        choices: makeChoices(p.value, [-2, -1, 1, 2, -3, 3], 0, 9),
        answer: String(p.value),
        explanation: `${n}의 ${p.name}는 ${p.value}이에요.`,
      };
    }

    // 크기 비교
    if (type === 2) {
      let a = rand(1000, 9999), b = rand(1000, 9999);
      while (a === b) b = rand(1000, 9999);
      const answer = Math.max(a, b);
      const set = new Set([answer, Math.min(a, b)]);
      for (const d of shuffle([-1, 1, -10, 10, -100, 100, -1000, 1000])) {
        if (set.size >= 4) break;
        const v = answer + d;
        if (v >= 1000 && v <= 9999) set.add(v);
      }
      return {
        unitId: "2-2-1",
        question: `${a}과 ${b} 중 더 큰 수는?`,
        choices: [...set].sort((x, y) => x - y).slice(0, 4).map(String),
        answer: String(answer),
        explanation: `${a}과 ${b} 중 더 큰 수는 ${answer}이에요.`,
      };
    }

    // 자릿값 구성
    const th = rand(1, 9), h = rand(0, 9), t = rand(0, 9), o = rand(0, 9);
    const answer = th * 1000 + h * 100 + t * 10 + o;
    return {
      unitId: "2-2-1",
      question: `1000이 ${th}개, 100이 ${h}개, 10이 ${t}개, 1이 ${o}개인 수는?`,
      choices: makeChoices(answer, [-1, 1, -10, 10, -100, 100], 1000, 9999),
      answer: String(answer),
      explanation: `${th}×1000 + ${h}×100 + ${t}×10 + ${o} = ${answer}이에요.`,
    };
  },

  // ══════════════════════════════
  //  2-2-2: 곱셈구구
  // ══════════════════════════════
  "2-2-2"() {
    const type = rand(0, 3);

    // 곱셈 계산
    if (type === 0) {
      const a = rand(2, 9), b = rand(1, 9);
      const answer = a * b;
      // 같은 단의 인접 곱을 오답으로 활용
      const deltas = [-a, a, -2 * a, 2 * a, -1, 1];
      return {
        unitId: "2-2-2",
        question: `${a} × ${b} = □`,
        choices: makeChoices(answer, deltas, 2, 81),
        answer: String(answer),
        explanation: `${a} × ${b} = ${answer}이에요.`,
      };
    }

    // 역방향: A × □ = C
    if (type === 1) {
      const a = rand(2, 9), b = rand(1, 9);
      const c = a * b;
      return {
        unitId: "2-2-2",
        question: `${a} × □ = ${c}`,
        choices: makeChoices(b, DELTAS_SMALL, 1, 9),
        answer: String(b),
        explanation: `${a} × ${b} = ${c}이에요.`,
      };
    }

    // 크기 비교: 4개 식 중 가장 큰 값
    if (type === 2) {
      let pairs, maxVal, maxIdx, tries = 0;
      do {
        pairs = Array.from({ length: 4 }, () => [rand(2, 9), rand(1, 9)]);
        const values = pairs.map(([x, y]) => x * y);
        maxVal = Math.max(...values);
        maxIdx = values.filter(v => v === maxVal).length;
      } while (maxIdx > 1 && ++tries < 100); // 최댓값이 유일해야 함 (최대 100회 재시도)

      const values = pairs.map(([x, y]) => x * y);
      const mi = values.indexOf(maxVal);
      const [ma, mb] = pairs[mi];
      const choices = pairs.map(([x, y]) => `${x}×${y}`);
      return {
        unitId: "2-2-2",
        question: `다음 중 계산 결과가 가장 큰 것은?\n${choices.map((c, i) => `${i + 1}) ${c}`).join("   ")}`,
        choices,
        answer: `${ma}×${mb}`,
        explanation: `${ma} × ${mb} = ${maxVal}이 가장 커요.`,
      };
    }

    // 활용 문제: 한 봉지에 A개씩 B봉지
    const a = rand(2, 9), b = rand(2, 9);
    const answer = a * b;
    const deltas = [-a, a, -1, 1, -2, 2];
    return {
      unitId: "2-2-2",
      question: `한 봉지에 ${a}개씩 ${b}봉지이면 모두 몇 개인가요?`,
      choices: makeChoices(answer, deltas, 2, 81),
      answer: String(answer),
      explanation: `${a} × ${b} = ${answer}개예요.`,
    };
  },
};

// ─────────────────────────────────────────
//  메인 함수 (export)
// ─────────────────────────────────────────

/**
 * 단원 ID를 받아 문제 1개를 랜덤 생성한다.
 * @param {string} unitId - 예: "1-1-1", "2-2-2"
 * @returns {{ unitId, question, choices, answer, explanation } | null}
 */
function generateProblem(unitId) {
  const gen = generators[unitId];
  if (!gen) {
    console.error(`[problem_generator] 알 수 없는 unitId: "${unitId}"`);
    return null;
  }
  return gen();
}

// Node.js / CommonJS 환경 지원
if (typeof module !== "undefined" && module.exports) {
  module.exports = { generateProblem, UNIT_MENU };
}

// ─────────────────────────────────────────
//  단원별 테스트 출력
// ─────────────────────────────────────────
const ALL_UNITS = [
  "1-1-1", "1-1-3", "1-1-5",
  "1-2-1", "1-2-2", "1-2-4", "1-2-6",
  "2-1-1", "2-1-3", "2-1-6",
  "2-2-1", "2-2-2",
];

const UNIT_NAMES = {
  "1-1-1": "9까지의 수",
  "1-1-3": "모으기와 가르기, 9 이하의 덧셈과 뺄셈",
  "1-1-5": "50까지의 수",
  "1-2-1": "100까지의 수",
  "1-2-2": "세 수의 덧셈·뺄셈, 10 만들기",
  "1-2-4": "두 자리 ± 한 자리 (받아올림·내림 포함)",
  "1-2-6": "두 자리 ± 두 자리 (받아올림·내림 없음)",
  "2-1-1": "세 자리 수",
  "2-1-3": "받아올림·내림 있는 두 자리 덧셈·뺄셈",
  "2-1-6": "곱셈의 기초",
  "2-2-1": "네 자리 수",
  "2-2-2": "곱셈구구",
};

console.log("════════════════════════════════════════");
console.log("  초등 1~2학년 수학 문제 생성기 테스트");
console.log("════════════════════════════════════════\n");

for (const unitId of ALL_UNITS) {
  const p = generateProblem(unitId);
  console.log(`【${unitId}】 ${UNIT_NAMES[unitId]}`);
  console.log(`  문제: ${p.question}`);
  console.log(`  선지: ${p.choices.join(" / ")}`);
  console.log(`  정답: ${p.answer}`);
  console.log(`  해설: ${p.explanation}`);
  console.log();
}
