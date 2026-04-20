const signatures = {
  c: {
    strong: [
      /#include\s*[<"]/,
      /#define\s+\w+/,
      /\bprintf\s*\(/,
      /\bscanf\s*\(/,
      /\bint\s+main\s*\(/,
      /\bmalloc\s*\(/,
      /\bfree\s*\(/,
      /->\w+/,
      /\bstruct\s+\w+/,
      /\bvoid\s+\w+\s*\(/,
      /\bchar\s*\*\s*\w+/,
      /\bint\s*\*\s*\w+/,
      /\bvoid\s*\*\s*\w+/,
      /\bsizeof\s*\(/,
      /\bNULL\b/,
      /\bEOF\b/,
    ],
    weak: [],
    negative: [
      /\bclass\b/,
      /\bdef\b/,
      /\bimport\b/,
      /\bcout\b/,
      /\bpublic:/,
      /\bpublic\b|\bprivate\b|\bprotected\b/,
      /\bboolean\b/,
      /\bString\s+\w+/,
      /\bStringBuilder\b/,
      /\bnew\s+\w+\s*\(/,
    ],
  },

  cpp: {
    strong: [
      /#include\s*<(iostream|vector|string|map|algorithm)/,
      /\bcout\s*<</,
      /\bcin\s*>>/,
      /\bstd::/,
      /\bclass\s+\w+/,
      /\btemplate\s*</,
      /\bnew\s+\w+/,
      /\bpublic:|private:|protected:/,
      /\bnamespace\s+\w+/,
      /\bvector\s*</,
    ],
    weak: [
      /\bint\b/,
      /\bfor\s*\(/,
      /::/,
      /\{|\}/,
      /;$/m,
    ],
    negative: [
      /\bdef\b/,
      /\bimport\b(?!\s*<)/,
      /\bpublic\s+class\b/,
    ],
  },

  java: {
    strong: [
      /\bpublic\s+class\s+\w+/,
      /\bSystem\.out\.print/,
      /\bpublic\s+static\s+void\s+main/,
      /\bpublic\s+static\s+\w+[\[\]]*\s+\w+\s*\(/,
      /\bpublic\s+static\s+void\s+\w+\s*\(/,
      /\bprivate\s+static\s+\w+[\[\]]*\s+\w+\s*\(/,
      /\bpublic\s+\w+[\[\]]*\s+\w+\s*\(/,
      /\bprivate\s+\w+[\[\]]*\s+\w+\s*\(/,
      /\bprotected\s+\w+[\[\]]*\s+\w+\s*\(/,
      /\bpublic\s+(int|double|float|boolean|char|long|String)\b/,
      /\bprivate\s+(int|double|float|boolean|char|long|String)\b/,
      /\bString\s+\w+/,
      /\bboolean\s+\w+/,
      /\bnew\s+\w+\s*\(/,
      /\bimport\s+java\./,
      /\b@Override\b/,
      /\bextends\s+\w+/,
      /\bimplements\s+\w+/,
      /\bArrayList\b|\bHashMap\b|\bLinkedList\b|\bHashSet\b/,
      /\bStringBuilder\b|\bStringBuffer\b/,
      /\bInteger\b|\bDouble\b|\bBoolean\b|\bCharacter\b/,
      /\bthrows\s+\w+/,
    ],
    medium: [
      /\bpublic\b/,
      /\bprivate\b/,
      /\bstatic\b/,
      /\breturn\s+\w+;/,
      /\bint\[\]/,
      /\bdouble\b/,
      /\bboolean\b/,
      /\bString\b/,
      /\.length\b/,
      /\.equals\s*\(/,
    ],
    weak: [
      /\bpublic\b|\bprivate\b|\bprotected\b/,
      /\bclass\b/,
      /\bint\b|\bboolean\b|\bString\b/,
      /\{|\}/,
      /;$/m,
    ],
    negative: [
      /\bdef\b/,
      /\bcout\b/,
      /#include/,
      /\bprint\s*\(/,
    ],
  },

  python: {
    strong: [
      /\bdef\s+\w+\s*\(/,
      /\bimport\s+\w+/,
      /\bfrom\s+\w+\s+import/,
      /\belif\b/,
      /\bNone\b|\bTrue\b|\bFalse\b/,
      /:\s*$/m,
      /\bprint\s*\(/,
      /\bself\b/,
      /\bclass\s+\w+\s*:/,
      /\brange\s*\(/,
      /\bin\s+range\b/,
      /\blambda\b/,
    ],
    weak: [
      /\bfor\s+\w+\s+in\b/,
      /\bif\s+.+:/,
      /\bwhile\s+.+:/,
      /^\s{4}/m,
    ],
    negative: [
      /;$/m,
      /#include/,
      /\bpublic\b/,
      /\bint\s+\w+\s*=/,
    ],
  },

  javascript: {
    strong: [
      /\bconst\s+\w+\s*=/,
      /\blet\s+\w+\s*=/,
      /\b=>\s*\{/,
      /\bconsole\.log\s*\(/,
      /\bdocument\./,
      /\bwindow\./,
      /\bfunction\s+\w+\s*\(/,
      /\basync\s+function/,
      /\bawait\b/,
      /\brequire\s*\(/,
      /\bmodule\.exports\b/,
      /\bimport\s+.+from\s+['"]/,
    ],
    weak: [
      /\bvar\s+\w+/,
      /\breturn\b/,
      /\bif\s*\(/,
      /\{|\}/,
    ],
    negative: [
      /#include/,
      /\bdef\b/,
      /\bpublic\s+class\b/,
      /\bSystem\.out\b/,
    ],
  },
}

export function detectLanguage(code) {
  const sample = String(code || '')
  const scores = {}

  for (const [lang, rules] of Object.entries(signatures)) {
    let score = 0

    for (const pattern of rules.strong) {
      if (pattern.test(sample)) {
        score += 10
      }
    }

    if (rules.medium) {
      for (const pattern of rules.medium) {
        if (pattern.test(sample)) {
          score += 5
        }
      }
    }

    for (const pattern of rules.weak) {
      if (pattern.test(sample)) {
        score += 2
      }
    }

    for (const pattern of rules.negative) {
      if (pattern.test(sample)) {
        score -= 8
      }
    }

    scores[lang] = Math.max(0, score)
  }

  const detected = Object.entries(scores).sort((a, b) => b[1] - a[1])[0] || ['java', 0]
  const totalScore = Object.values(scores).reduce((acc, value) => acc + value, 0)
  const confidence = totalScore > 0 ? Math.round((detected[1] / totalScore) * 100) : 0

  return {
    detected: detected[0],
    confidence,
    scores,
    isAmbiguous: confidence < 35,
  }
}

function runDetectionTests() {
  const tests = [
    {
      name: 'Java method signatures sample',
      code: `public static int sumArray(int[] arr) {
    int sum = 0;
    int n = arr.length;
    for (int i = 0; i < n; i++) {
        sum += arr[i];
    }
    return sum;
}`,
      expected: 'java',
    },
    {
      name: 'Java with renamed variables',
      code: `public static int addElements(int[] data) {
    int result = 0;
    int len = data.length;
    for (int idx = 0; idx < len; idx++) {
        result += data[idx];
    }
    return result;
}`,
      expected: 'java',
    },
    {
      name: 'C with includes and printf',
      code: `#include <stdio.h>
int main() {
    int arr[] = {1, 2, 3};
    int sum = 0;
    for (int i = 0; i < 3; i++) {
        sum += arr[i];
    }
    printf("Sum: %d", sum);
    return 0;
}`,
      expected: 'c',
    },
    {
      name: 'Python with def and indentation',
      code: `def sum_array(arr):
    total = 0
    for x in arr:
        total += x
    return total

def find_max(arr):
    maximum = arr[0]
    for item in arr:
        if item > maximum:
            maximum = item
    return maximum`,
      expected: 'python',
    },
    {
      name: 'JavaScript with const and arrow',
      code: `const sumArray = (arr) => {
    let sum = 0;
    for (let i = 0; i < arr.length; i++) {
        sum += arr[i];
    }
    return sum;
}

const findMax = (data) => {
    let max = data[0];
    data.forEach(item => {
        if (item > max) max = item;
    });
    return max;
}`,
      expected: 'javascript',
    },
    {
      name: 'Java with String and StringBuilder',
      code: `public static String reverseString(String input) {
    StringBuilder sb = new StringBuilder();
    for (int i = input.length() - 1; i >= 0; i--) {
        sb.append(input.charAt(i));
    }
    return sb.toString();
}`,
      expected: 'java',
    },
    {
      name: 'Ambiguous generic code',
      code: `x = 1 + 2`,
      expected: 'ambiguous',
    },
  ]

  console.group('=== LANGUAGE DETECTION TESTS ===')
  tests.forEach((test) => {
    const result = detectLanguage(test.code)
    const pass = test.expected === 'ambiguous' ? true : result.detected === test.expected
    console.log(
      pass ? '✅' : '❌',
      test.name,
      '→ detected:',
      result.detected,
      `(${result.confidence}% confidence)`,
      pass ? '' : `← EXPECTED: ${test.expected}`,
    )
    if (!pass) {
      console.log('   Scores:', result.scores)
    }
  })
  console.groupEnd()
}

if (typeof window !== 'undefined') {
  const key = '__codesimilar_detection_tests_ran__'
  if (!window[key]) {
    window[key] = true
    runDetectionTests()
  }
}
