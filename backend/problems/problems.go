package problems

type Problem struct {
	ID       int
	Function string
	Tests    []Test
	IsVoid   bool
}

type Test struct {
	Call     string
	Expected string
}

var Problems = map[int]Problem{
	1: {ID: 1, Function: "main", Tests: []Test{{Call: "", Expected: "1"}}},
	2: {ID: 2, Function: "main", Tests: []Test{{Call: "", Expected: "a"}}},
	3: {ID: 3, Function: "main", Tests: []Test{{Call: "", Expected: "b"}}},
	4: {ID: 4, Function: "main", Tests: []Test{{Call: "", Expected: "f"}}},
	5: {ID: 5, Function: "main", Tests: []Test{{Call: "", Expected: "z"}}},
	6: {
		ID:       6,
		Function: "CheckNumber",
		Tests: []Test{
			{Call: `CheckNumber("Hello")`, Expected: "false\n"},
			{Call: `CheckNumber("Hello1")`, Expected: "true\n"},
			{Call: `CheckNumber("123")`, Expected: "true\n"},
			{Call: `CheckNumber(" ")`, Expected: "false\n"},
		},
	},
	7: {
		ID:       7,
		Function: "CountAlpha",
		Tests: []Test{
			{Call: `CountAlpha("Hello world")`, Expected: "10\n"},
			{Call: `CountAlpha("H e l l o")`, Expected: "5\n"},
			{Call: `CountAlpha("H1e2l3l4o")`, Expected: "5\n"},
			{Call: `CountAlpha("123!@#")`, Expected: "0\n"},
		},
	},
	8: {
		ID:       8,
		Function: "CountChar",
		Tests: []Test{
			{Call: `CountChar("Hello World", 'l')`, Expected: "3\n"},
			{Call: `CountChar("5  balloons", '5')`, Expected: "1\n"},
			{Call: `CountChar("   ", ' ')`, Expected: "3\n"},
			{Call: `CountChar("The 7 deadly sins", '7')`, Expected: "1\n"},
			{Call: `CountChar("", 'a')`, Expected: "0\n"},
		},
	},
	9: {
		ID:       9,
		Function: "PrintIf",
		Tests: []Test{
			{Call: `PrintIf("")`, Expected: "G\n\n"},
			{Call: `PrintIf("abc")`, Expected: "G\n\n"},
			{Call: `PrintIf("12")`, Expected: "Invalid Input\n\n"},
		},
	},
	10: {
		ID:       10,
		Function: "PrintIfNot",
		Tests: []Test{
			{Call: `PrintIfNot("abcdefz")`, Expected: "Invalid Input\n\n"},
			{Call: `PrintIfNot("abc")`, Expected: "Invalid Input\n\n"},
			{Call: `PrintIfNot("")`, Expected: "G\n\n"},
			{Call: `PrintIfNot("14")`, Expected: "G\n\n"},
		},
	},
	11: {
		ID:       11,
		Function: "RectPerimeter",
		Tests: []Test{
			{Call: `RectPerimeter(10, 2)`, Expected: "24\n"},
			{Call: `RectPerimeter(434343, 898989)`, Expected: "2666664\n"},
			{Call: `RectPerimeter(10, -2)`, Expected: "-1\n"},
			{Call: `RectPerimeter(-5, 5)`, Expected: "-1\n"},
		},
	},
	12: {
		ID:       12,
		Function: "RetainFirstHalf",
		Tests: []Test{
			{Call: `RetainFirstHalf("This is the 1st halfThis is the 2nd half")`, Expected: "This is the 1st half\n"},
			{Call: `RetainFirstHalf("A")`, Expected: "A\n"},
			{Call: `RetainFirstHalf("")`, Expected: "\n"},
			{Call: `RetainFirstHalf("Hello World")`, Expected: "Hello\n"},
			{Call: `RetainFirstHalf("abcdef")`, Expected: "abc\n"},
		},
	},
	13: {
		ID:       13,
		Function: "CamelToSnakeCase",
		Tests: []Test{
			{Call: `CamelToSnakeCase("HelloWorld")`, Expected: "Hello_World\n"},
			{Call: `CamelToSnakeCase("helloWorld")`, Expected: "hello_World\n"},
			{Call: `CamelToSnakeCase("camelCase")`, Expected: "camel_Case\n"},
			{Call: `CamelToSnakeCase("CAMELtoSnackCASE")`, Expected: "CAMELtoSnackCASE\n"},
			{Call: `CamelToSnakeCase("camelToSnakeCase")`, Expected: "camel_To_Snake_Case\n"},
			{Call: `CamelToSnakeCase("hey2")`, Expected: "hey2\n"},
		},
	},
	14: {
		ID:       14,
		Function: "DigitLen",
		Tests: []Test{
			{Call: `DigitLen(100, 10)`, Expected: "3\n"},
			{Call: `DigitLen(100, 2)`, Expected: "7\n"},
			{Call: `DigitLen(-100, 16)`, Expected: "2\n"},
			{Call: `DigitLen(100, -1)`, Expected: "-1\n"},
		},
	},
	15: {
		ID:       15,
		Function: "FirstWord",
		Tests: []Test{
			{Call: `FirstWord("hello there")`, Expected: "hello\n"},
			{Call: `FirstWord("")`, Expected: "\n"},
			{Call: `FirstWord("   hello         bye")`, Expected: "hello\n"},
		},
	},
	16: {
		ID:       16,
		Function: "FishAndChips",
		Tests: []Test{
			{Call: `FishAndChips(4)`, Expected: "fish\n"},
			{Call: `FishAndChips(9)`, Expected: "chips\n"},
			{Call: `FishAndChips(6)`, Expected: "fish and chips\n"},
			{Call: `FishAndChips(-2)`, Expected: "error: number is negative\n"},
			{Call: `FishAndChips(7)`, Expected: "error: non divisible\n"},
		},
	},
	17: {
		ID:       17,
		Function: "Gcd",
		Tests: []Test{
			{Call: `Gcd(42, 10)`, Expected: "2\n"},
			{Call: `Gcd(42, 12)`, Expected: "6\n"},
			{Call: `Gcd(14, 77)`, Expected: "7\n"},
			{Call: `Gcd(17, 3)`, Expected: "1\n"},
			{Call: `Gcd(0, 5)`, Expected: "0\n"},
			{Call: `Gcd(5, 0)`, Expected: "0\n"},
		},
	},
	18: {
		ID:       18,
		Function: "HashCode",
		Tests: []Test{
			{Call: `HashCode("A")`, Expected: "B\n"},
			{Call: `HashCode("AB")`, Expected: "CD\n"},
			{Call: `HashCode("BAC")`, Expected: "EDF\n"},
			{Call: `HashCode("Hello World")`, Expected: "Spwwz+bz}wo\n"},
		},
	},
	19: {
		ID:       19,
		Function: "LastWord",
		Tests: []Test{
			{Call: `LastWord("this        ...       is sparta, then again, maybe    not")`, Expected: "not\n"},
			{Call: `LastWord(" lorem,ipsum ")`, Expected: "lorem,ipsum\n"},
			{Call: `LastWord(" ")`, Expected: "\n"},
		},
	},
	20: {
		ID:       20,
		Function: "RepeatAlpha",
		Tests: []Test{
			{Call: `RepeatAlpha("abc")`, Expected: "abbccc\n"},
			{Call: `RepeatAlpha("Choumi.")`, Expected: "CCChhhhhhhhooooooooooooooouuuuuuuuuuuuuuuuuuuuummmmmmmmmmmmmiiiiiiiii.\n"},
			{Call: `RepeatAlpha("")`, Expected: "\n"},
			{Call: `RepeatAlpha("abacadaba 01!")`, Expected: "abbacccaddddabba 01!\n"},
		},
	},
	21: {
		ID:       21,
		Function: "main",
		Tests: []Test{
			{Call: `"hella there" "a" "o"`, Expected: "hello there\n"},
			{Call: `"hallo thara" "a" "e"`, Expected: "hello there\n"},
			{Call: `"abcd" "z" "l"`, Expected: "abcd\n"},
			{Call: `"one" "two"`, Expected: ""},
		},
	},
	22: {
		ID:       22,
		Function: "main",
		Tests: []Test{
			{Call: `"you see it's easy to display the same thing"`, Expected: "you see it's easy to display the same thing\n"},
			{Call: `" only    it's  harder   "`, Expected: "only it's harder\n"},
			{Call: "", Expected: "\n"},
		},
	},
	23: {
		ID:       23,
		Function: "main",
		Tests: []Test{
			{Call: `"you   see   it's   easy   to   display   the   same   thing"`, Expected: "you   see   it's   easy   to   display   the   same   thing\n"},
			{Call: `"   only  it's harder   "`, Expected: "only   it's   harder\n"},
			{Call: `" how funny it is" "did you  hear, Mathilde ?"`, Expected: ""},
			{Call: `""`, Expected: ""},
		},
	},
	24: {
		ID:       24,
		Function: "FindPrevPrime",
		Tests: []Test{
			{Call: `FindPrevPrime(5)`, Expected: "5\n"},
			{Call: `FindPrevPrime(4)`, Expected: "3\n"},
			{Call: `FindPrevPrime(10)`, Expected: "7\n"},
			{Call: `FindPrevPrime(2)`, Expected: "2\n"},
			{Call: `FindPrevPrime(1)`, Expected: "0\n"},
		},
	},
	25: {
		ID:       25,
		Function: "FromTo",
		Tests: []Test{
			{Call: `FromTo(1, 10)`, Expected: "01, 02, 03, 04, 05, 06, 07, 08, 09, 10\n"},
			{Call: `FromTo(10, 1)`, Expected: "10, 09, 08, 07, 06, 05, 04, 03, 02, 01\n"},
			{Call: `FromTo(10, 10)`, Expected: "10\n"},
			{Call: `FromTo(100, 10)`, Expected: "Invalid\n"},
		},
	},
	26: {
		ID:       26,
		Function: "IsCapitalized",
		Tests: []Test{
			{Call: `IsCapitalized("Hello! How are you?")`, Expected: "false\n"},
			{Call: `IsCapitalized("Hello How Are You")`, Expected: "true\n"},
			{Call: `IsCapitalized("Whats 4this 100K?")`, Expected: "true\n"},
			{Call: `IsCapitalized("Whatsthis4")`, Expected: "true\n"},
			{Call: `IsCapitalized("!!!!Whatsthis4")`, Expected: "true\n"},
			{Call: `IsCapitalized("")`, Expected: "false\n"},
		},
	},
	27: {
		ID:       27,
		Function: "Itoa",
		Tests: []Test{
			{Call: `Itoa(12345)`, Expected: "12345\n"},
			{Call: `Itoa(0)`, Expected: "0\n"},
			{Call: `Itoa(-1234)`, Expected: "-1234\n"},
			{Call: `Itoa(987654321)`, Expected: "987654321\n"},
			{Call: `Itoa(-2147483648)`, Expected: "-2147483648\n"}, // Тест на min int32
		},
	},
	// ... в мапе проблем:
	28: {
		ID:       28,
		Function: "PrintMemory",
		IsVoid:   true, // Укажи true для функций, которые сами печатают
		Tests: []Test{
			{
				Call:     `PrintMemory([10]byte{'h', 'e', 'l', 'l', 'o', 16, 21, '*'})`,
				Expected: "68 65 6c 6c\n6f 10 15 2a\n00 00\nhello..*..\n",
			},
		},
	},
	29: {
		ID:       29,
		Function: "main",
		Tests: []Test{
			{
				Call:     "",
				Expected: "987, 986, 985, 984, 983, 982, 981, 980, 976, 975, 974, 973, 972, 971, 970, 965, 964, 963, 962, 961, 960, 954, 953, 952, 951, 950, 943, 942, 941, 940, 932, 931, 930, 921, 920, 910, 876, 875, 874, 873, 872, 871, 870, 865, 864, 863, 862, 861, 860, 854, 853, 852, 851, 850, 843, 842, 841, 840, 832, 831, 830, 821, 820, 810, 765, 764, 763, 762, 761, 760, 754, 753, 752, 751, 750, 743, 742, 741, 740, 732, 731, 730, 721, 720, 710, 654, 653, 652, 651, 650, 643, 642, 641, 640, 632, 631, 630, 621, 620, 610, 543, 542, 541, 540, 532, 531, 530, 521, 520, 510, 432, 431, 430, 421, 420, 410, 321, 320, 310, 210\n",
			},
		},
	},
	30: {
		ID:       30,
		Function: "ThirdTimeIsACharm",
		IsVoid:   false,
		Tests: []Test{
			{
				Call:     "ThirdTimeIsACharm(\"123456789\")",
				Expected: "369\n",
			},
			{
				Call:     "ThirdTimeIsACharm(\"a b c d e f\")",
				Expected: "b e\n",
			},
			{
				Call:     "ThirdTimeIsACharm(\"12\")",
				Expected: "\n",
			},
		},
	},
	31: {
		ID:       31,
		Function: "WeAreUnique",
		IsVoid:   false,
		Tests: []Test{
			{Call: `WeAreUnique("foo", "boo")`, Expected: "2\n"},
			{Call: `WeAreUnique("", "")`, Expected: "-1\n"},
			{Call: `WeAreUnique("abc", "def")`, Expected: "6\n"},
			{Call: `WeAreUnique("hello", "hello")`, Expected: "0\n"},
			{Call: `WeAreUnique("banana", "bana")`, Expected: "0\n"},
		},
	},
	32: {
		ID:       32,
		Function: "ZipString",
		IsVoid:   false,
		Tests: []Test{
			{Call: `ZipString("YouuungFellllas")`, Expected: "1Y1o3u1n1g1F1e4l1a1s\n"},
			{Call: `ZipString("Helloo Therre!")`, Expected: "1H1e2l2o1 1T1h1e2r1e1!\n"},
			{Call: `ZipString("aaaaabbbba")`, Expected: "5a4b1a\n"},
			{Call: `ZipString("")`, Expected: "\n"},
		},
	},
	33: {
		ID:       33,
		Function: "main",
		Tests: []Test{
			{Call: `5`, Expected: "10\n"},
			{Call: `7`, Expected: "17\n"},
			{Call: `-2`, Expected: "0\n"},
			{Call: `0`, Expected: "0\n"},
			{Call: `1`, Expected: "0\n"},
			{Call: `5 7`, Expected: "0\n"},
		},
	},
	34: {
		ID:       34,
		Function: "CanJump",
		IsVoid:   false,
		Tests: []Test{
			{Call: `CanJump([]uint{2, 3, 1, 1, 4})`, Expected: "true\n"},
			{Call: `CanJump([]uint{3, 2, 1, 0, 4})`, Expected: "false\n"},
			{Call: `CanJump([]uint{0})`, Expected: "true\n"},
			{Call: `CanJump([]uint{1, 1, 1, 1, 0})`, Expected: "true\n"},
			{Call: `CanJump([]uint{})`, Expected: "false\n"},
		},
	},
	35: {
		ID:       35,
		Function: "Chunk",
		IsVoid:   true,
		Tests: []Test{
			{Call: `Chunk([]int{0, 1, 2, 3, 4, 5, 6, 7}, 3)`, Expected: "[[0 1 2] [3 4 5] [6 7]]\n"},
			{Call: `Chunk([]int{0, 1, 2, 3, 4, 5, 6, 7}, 0)`, Expected: "\n"},
			{Call: `Chunk([]int{}, 10)`, Expected: "[]\n"},
			{Call: `Chunk([]int{0, 1, 2, 3, 4, 5, 6, 7}, 5)`, Expected: "[[0 1 2 3 4] [5 6 7]]\n"},
		},
	},
	36: {
		ID:       36,
		Function: "ConcatAlternate",
		IsVoid:   false,
		Tests: []Test{
			{Call: `ConcatAlternate([]int{1, 2, 3}, []int{4, 5, 6})`, Expected: "[1 4 2 5 3 6]\n"},
			{Call: `ConcatAlternate([]int{2, 4, 6, 8, 10}, []int{1, 3, 5, 7, 9, 11})`, Expected: "[1 2 3 4 5 6 7 8 9 10 11]\n"},
			{Call: `ConcatAlternate([]int{1, 2, 3}, []int{4, 5, 6, 7, 8, 9})`, Expected: "[4 1 5 2 6 3 7 8 9]\n"},
			{Call: `ConcatAlternate([]int{1, 2, 3}, []int{})`, Expected: "[1 2 3]\n"},
		},
	},
	37: {
		ID:       37,
		Function: "ConcatSlice",
		IsVoid:   false,
		Tests: []Test{
			{Call: `ConcatSlice([]int{1, 2, 3}, []int{4, 5, 6})`, Expected: "[1 2 3 4 5 6]\n"},
			{Call: `ConcatSlice([]int{}, []int{-10, 0, 2})`, Expected: "[-10 0 2]\n"},
			{Call: `ConcatSlice([]int{-10, 0, 2}, []int{})`, Expected: "[-10 0 2]\n"},
			{Call: `ConcatSlice([]int{}, []int{})`, Expected: "[]\n"},
			{Call: `ConcatSlice([]int{1, 2, 3}, []int{4, 5, 6, 3, 4, 5, 6})`, Expected: "[1 2 3 4 5 6 3 4 5 6]\n"},
			{Call: `ConcatSlice([]int{0, 0, 0}, []int{0, 0, 0})`, Expected: "[0 0 0 0 0 0]\n"},
		},
	},
	38: {
		ID:       38,
		Function: "main",
		Tests: []Test{
			{Call: "225225", Expected: "3*3*5*5*7*11*13\n"},
			{Call: "8333325", Expected: "3*3*5*5*7*11*13*37\n"},
			{Call: "9539", Expected: "9539\n"},
			{Call: "42", Expected: "2*3*7\n"},
			{Call: "1", Expected: ""},
			{Call: "a", Expected: ""},
		},
	},
	39: {
		ID:       39,
		Function: "main",
		Tests: []Test{
			{Call: `"fgex.;" "tyf34gdgf;'ektufjhgdgex.;.;rtjynur6"`, Expected: "1\n"},
			{Call: `"abc" "2altrb53c.sse"`, Expected: "1\n"},
			{Call: `"abc" "btarc"`, Expected: "0\n"},
			{Call: `"DD" "DABC"`, Expected: "0\n"},
			{Call: `"" "any"`, Expected: "1\n"},
		},
	},
	40: {
		ID:       40,
		Function: "main",
		IsVoid:   true,
		Tests: []Test{
			{Call: "padinton paqefwtdjetyiytjneytjoeyjnejeyj", Expected: "padinto\n"},
			{Call: "ddf6vewg64f twthgdwthdwfteewhrtag6h4ffdhsd", Expected: "df6ewg4\n"},
			{Call: "abcdefghij efghijlmnopq", Expected: "efghij\n"},
			{Call: "123456 456789", Expected: "456\n"},
			{Call: "1 1", Expected: "1\n"},
			{Call: "1 2", Expected: "\n"},
			{Call: "onlyoneargument", Expected: ""},
			{Call: "one two three", Expected: ""},
			{Call: "", Expected: ""},
			{Call: "zY987654321ab 0123456789zY", Expected: "zY987654321\n"},
		},
	},
	41: {
		ID:       41,
		Function: "main",
		Tests: []Test{
			{
				Call:     "First SMALL TesT",
				Expected: "firsT\nsmalL\ntesT\n",
			},
			{
				Call:     `"SEconD Test IS a LItTLE EasIEr" "Go"`,
				Expected: "seconD\ntesT\niS\nA\nlittlE\neasieR\ngO\n",
			},
			{
				Call:     `"bEwaRe IT'S NoT HARd WhEN"`,
				Expected: "bewarE\nit'S\nnoT\nharD\nwheN\n",
			},
			{
				Call:     `"123456789 for the road e"`,
				Expected: "123456789\nfoR\nthE\nroaD\nE\n",
			},
		},
	},

	42: {
		ID:       42,
		Function: "SaveAndMiss",
		IsVoid:   false,
		Tests: []Test{
			{Call: `SaveAndMiss("123456789", 3)`, Expected: "123789\n"},
			{Call: `SaveAndMiss("abcdefghijklmnopqrstuvwyz", 3)`, Expected: "abcghimnostuz\n"},
			{Call: `SaveAndMiss("", 3)`, Expected: "\n"},
			{Call: `SaveAndMiss("hello you all ! ", 0)`, Expected: "hello you all ! \n"},
			{Call: `SaveAndMiss("what is your name?", -1)`, Expected: "what is your name?\n"},
		},
	},
	43: {
		ID:       43,
		Function: "main",
		Tests: []Test{
			{Call: `zpadinton paqefwtdjetyiytjneytjoeyjnejeyj`, Expected: "zpadintoqefwjy\n"},
			{Call: `ddf6vewg64f gtwthgdwthdwfteewhrtag6h4ffdhsd`, Expected: "df6vewg4thras\n"},
			{Call: `rien "cette phrase ne cache rien"`, Expected: "rienct phas\n"},
			{Call: ``, Expected: "\n"},
			{Call: `one`, Expected: "\n"},
		},
	},
	44: {
		ID:       44,
		Function: "main",
		Tests: []Test{
			{Call: `" "`, Expected: ""},
			{Call: `"123" "123"`, Expected: "123\n"},
			{Call: `"abc" "abc"`, Expected: "abc\n"},
			{Call: `"ac" "abc"`, Expected: "ac\n"},
			{Call: `"13" "123"`, Expected: "13\n"},
			{Call: `"faya" "fgvvfdxcacpolhyghbreda"`, Expected: "faya\n"},
			{Call: `"faya" "fgvvfdxcacpolhyghbred"`, Expected: ""},
			{Call: `"error" "rrerrrfiiljdfxjyuifrrvcoojh"`, Expected: ""},
			{Call: `"error" "rrerrrfiiljdfxjyuifrrvcoojrh"`, Expected: "error\n"},
		},
	},
	45: {
		ID:       45,
		Function: "FifthAndSkip",
		IsVoid:   false,
		Tests: []Test{
			{Call: `FifthAndSkip("abcdefghijklmnopqrstuwxyz")`, Expected: "abcde ghijk mnopq stuwx z\n"},
			{Call: `FifthAndSkip("This is a short sentence")`, Expected: "Thisi ashor sente ce\n"},
			{Call: `FifthAndSkip("1234")`, Expected: "Invalid Input\n"},
			{Call: `FifthAndSkip("")`, Expected: "\n"},
		},
	},
	46: {
		ID:       46,
		Function: "NotDecimal",
		IsVoid:   false,
		Tests: []Test{
			{Call: `NotDecimal("0.1")`, Expected: "1\n"},
			{Call: `NotDecimal("174.2")`, Expected: "1742\n"},
			{Call: `NotDecimal("0.1255")`, Expected: "1255\n"},
			{Call: `NotDecimal("1.20525856")`, Expected: "120525856\n"},
			{Call: `NotDecimal("-0.0f00d00")`, Expected: "-0.0f00d00\n"},
			{Call: `NotDecimal("")`, Expected: "\n"},
			{Call: `NotDecimal("-19.525856")`, Expected: "-19525856\n"},
			{Call: `NotDecimal("1952")`, Expected: "1952\n"},
		},
	},
	47: {
		ID:       47,
		Function: "RevConcatAlternate",
		IsVoid:   false,
		Tests: []Test{
			{Call: `RevConcatAlternate([]int{1, 2, 3}, []int{4, 5, 6})`, Expected: "[3 6 2 5 1 4]\n"},
			{Call: `RevConcatAlternate([]int{1, 2, 3}, []int{4, 5, 6, 7, 8, 9})`, Expected: "[9 8 7 3 6 2 5 1 4]\n"},
			{Call: `RevConcatAlternate([]int{1, 2, 3, 9, 8}, []int{4, 5})`, Expected: "[8 9 3 2 5 1 4]\n"},
			{Call: `RevConcatAlternate([]int{1, 2, 3}, []int{})`, Expected: "[3 2 1]\n"},
		},
	},
	48: {
		ID:       48,
		Function: "Slice",
		IsVoid:   false,
		Tests: []Test{
			{Call: `Slice([]string{"a", "b", "c", "d", "e"}, 1)`, Expected: "[b c d e]\n"},
			{Call: `Slice([]string{"a", "b", "c", "d", "e"}, 2, 4)`, Expected: "[c d]\n"},
			{Call: `Slice([]string{"a", "b", "c", "d", "e"}, -3)`, Expected: "[c d e]\n"},
			{Call: `Slice([]string{"a", "b", "c", "d", "e"}, -2, -1)`, Expected: "[d]\n"},
			{Call: `Slice([]string{"a", "b", "c", "d", "e"}, 2, 0)`, Expected: "[]\n"},
		},
	},
	49: {
		ID:       49,
		Function: "main",
		Tests: []Test{
			{Call: `"[1, 2, 3, 4, 5]" "6"`, Expected: "Pairs with sum 6: [[0 4] [1 3]]\n"},
			{Call: `"[-1, 2, -3, 4, -5]" "1"`, Expected: "Pairs with sum 1: [[0 1] [2 3]]\n"},
			{Call: `"[1, 2, 3, 4, 5]" "10"`, Expected: "No pairs found.\n"},
			{Call: `"[-1, -2, -3, -4, -5]" "-5"`, Expected: "Pairs with sum -5: [[0 3] [1 2]]\n"},
			{Call: `"[1, 2, 3, 4, 20, -4, 5]" "2 5"`, Expected: "Invalid target sum.\n"},
			{Call: `"[1, 2, 3, 4, 20, p, 5]" "5"`, Expected: "Invalid number: p\n"},
			{Call: `"[1, 2, 3, 4" "5"`, Expected: "Invalid input.\n"},
		},
	},
	50: {
		ID:       50,
		Function: "main",
		Tests: []Test{
			{Call: `"the time of contempt precedes that of indifference"`, Expected: "indifference of that precedes contempt of time the\n"},
			{Call: `"abcdefghijklm"`, Expected: "abcdefghijklm\n"},
			{Call: `"he stared at the mountain"`, Expected: "mountain the at stared he\n"},
			{Call: `""`, Expected: "\n"},
		},
	},
	51: {
		ID:       51,
		Function: "main",
		Tests: []Test{
			{Call: `"abc   "`, Expected: "abc\n"},
			{Call: `"Let there     be light"`, Expected: "there be light Let\n"},
			{Call: `"     AkjhZ zLKIJz , 23y"`, Expected: "zLKIJz , 23y AkjhZ\n"},
			{Call: `""`, Expected: "\n"},
			{Call: `"однослово"`, Expected: "однослово\n"},
		},
	},
	52: {
		ID:       52,
		Function: "WordFlip",
		IsVoid:   false,
		Tests: []Test{
			{Call: `WordFlip("First second last")`, Expected: "last second First\n"},
			{Call: `WordFlip("")`, Expected: "Invalid Output\n"},
			{Call: `WordFlip("     ")`, Expected: "Invalid Output\n"},
			{Call: `WordFlip(" hello  all  of  you! ")`, Expected: "you! of all hello\n"},
			{Call: `WordFlip(" Bleach ")`, Expected: "Bleach\n"},
			{Call: `WordFlip(" Attack on Titan")`, Expected: "Titan on Attack\n"},
			{Call: `WordFlip("Spy X Family")`, Expected: "Family X Spy\n"},
			{Call: `WordFlip("Z")`, Expected: "Z\n"},
			{Call: `WordFlip("email123@live.fr")`, Expected: "email123@live.fr\n"},
			{Call: `WordFlip("write  ==> 45m$")`, Expected: "45m$ ==> write\n"},
			{Call: `WordFlip("-552")`, Expected: "-552\n"},
			{Call: `WordFlip("w58tw7474abc")`, Expected: "w58tw7474abc\n"},
			{Call: `WordFlip("fifa world cup 2022")`, Expected: "2022 cup world fifa\n"},
		},
	},
	53: {
		ID:       53,
		Function: "ItoaBase",
		IsVoid:   false,
		Tests: []Test{
			{Call: "ItoaBase(10, 2)", Expected: "1010\n"},
			{Call: "ItoaBase(255, 16)", Expected: "FF\n"},
			{Call: "ItoaBase(-12, 4)", Expected: "-30\n"},
			{Call: "ItoaBase(0, 10)", Expected: "0\n"},
			{Call: "ItoaBase(125, 8)", Expected: "175\n"},
		},
	},
	54: {
		ID:       54,
		Function: "main",
		Tests: []Test{
			{Call: ``, Expected: "options: abcdefghijklmnopqrstuvwxyz\n"},
			{Call: `-abc -ijk`, Expected: "00000000 00000000 00000111 00000111\n"},
			{Call: `-z`, Expected: "00000010 00000000 00000000 00000000\n"},
			{Call: `-abc -hijk`, Expected: "options: abcdefghijklmnopqrstuvwxyz\n"},
			{Call: `-zh`, Expected: "00000010 00000000 00000000 10000000\n"},
			{Call: `-%`, Expected: "Invalid Option\n"},
			{Call: `-`, Expected: "Invalid Option\n"},
		},
	},
	55: {
		ID:       55,
		Function: "main",
		Tests: []Test{
			{Call: `"pig"`, Expected: "igpay\n"},
			{Call: `"Is"`, Expected: "Isay\n"},
			{Call: `"crunch"`, Expected: "unchcray\n"},
			{Call: `"crnch"`, Expected: "No vowels\n"},
			{Call: `"apple"`, Expected: "appleay\n"},
		},
	},
	56: {
		ID:       56,
		Function: "main",
		Tests: []Test{
			{Call: `123`, Expected: "C+X+X+I+I+I\nCXXIII\n"},
			{Call: `999`, Expected: "(M-C)+(C-X)+(X-I)\nCMXCIX\n"},
			{Call: `3999`, Expected: "M+M+M+(M-C)+(C-X)+(X-I)\nMMMCMXCIX\n"},
			{Call: `4000`, Expected: "ERROR: cannot convert to roman digit\n"},
			{Call: `hello`, Expected: "ERROR: cannot convert to roman digit\n"},
			{Call: `0`, Expected: "ERROR: cannot convert to roman digit\n"},
		},
	},
	57: {
		ID:       57,
		Function: "main",
		Tests: []Test{
			// $ go run . '(johndoe)' | cat -e -> OK$
			{Call: `"(johndoe)"`, Expected: "OK\n"},

			// $ go run . '([)]' | cat -e -> Error$
			{Call: `"([)]"`, Expected: "Error\n"},

			// $ go run . '' '{[(0 + 0)(1 + 1)](3*(-1)){()}}' | cat -e -> OK$OK$
			// Здесь два аргумента: пустая строка и блок со скобками
			{Call: `"" "{[(0 + 0)(1 + 1)](3*(-1)){()}}"`, Expected: "OK\nOK\n"},

			// $ go run . '())' | cat -e -> Error$
			{Call: `"())"`, Expected: "Error\n"},

			// $ go run . ')(' | cat -e -> Error$
			{Call: `")("`, Expected: "Error\n"},

			// $ go run . (без аргументов) -> ничего не выводит
			{Call: ``, Expected: ""},
		},
	},
	58: {
		ID:       58,
		Function: "main",
		Tests: []Test{
			{Call: `"1 2 * 3 * 4 +"`, Expected: "10\n"},
			{Call: `"1 2 3 4 +"`, Expected: "Error\n"},
			{Call: `"     1      3 * 2 -"`, Expected: "1\n"},
			{Call: `"     1      3 * ksd 2 -"`, Expected: "Error\n"},
			{Call: `"10 2 /"`, Expected: "5\n"},
			{Call: `"5 2 %"`, Expected: "1\n"},
			{Call: `""`, Expected: "Error\n"},
		},
	},
	59: {
		ID:       59,
		Function: "main",
		Tests: []Test{
			{Call: `"++++++++++[>+++++++>++++++++++>+++>+<<<<-]>++.>+.+++++++..+++.>++.<<+++++++++++++++.>.+++.------.--------.>+.>."`, Expected: "Hello World!\n"},
			{Call: `"+++++[>++++[>++++H>+++++i<<-]>>>++\n<<<<-]>>--------.>+++++.>."`, Expected: "Hi\n"},
			{Call: `"++++++++++[>++++++++++>++++++++++>++++++++++<<<-]>---.>--.>-.>++++++++++."`, Expected: "abc\n"},
			{Call: `""`, Expected: ""},
		},
	},
	60: {
		ID:       60,
		Function: "main",
		Tests: []Test{
			{Call: `"(a)" "I'm heavy, jumpsuit is on steady, Lighter when I'm lower, higher when I'm heavy"`, Expected: "1: heavy\n2: steady\n3: heavy\n"},
			{Call: `"(e|n)" "I currently have 4 windows opened up… and I don’t know why."`, Expected: "1: currently\n2: currently\n3: have\n4: windows\n5: opened\n6: opened\n7: and\n8: don’t\n9: know\n"},
			{Call: `"(hi)" "He swore he just saw his sushi move."`, Expected: "1: his\n2: sushi\n"},
			{Call: `"(s)" ""`, Expected: ""},
			{Call: `"i" "Something in the air"`, Expected: ""},
		},
	},
}
