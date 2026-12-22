package problems

// Additional cases are available only to Submit and carry no client diagnostics.
var privateCases = map[int]Test{
	6:  {Call: "CheckNumber(\"\")", Expected: "false\n"},
	7:  {Call: "CountAlpha(\"Z!a- B_0x\")", Expected: "4\n"},
	8:  {Call: "CountChar(\"BanAna\", 'A')", Expected: "1\n"},
	9:  {Call: "PrintIf(\"ab\")", Expected: "Invalid Input\n\n"},
	10: {Call: "PrintIfNot(\"x\")", Expected: "G\n\n"},
	11: {Call: "RectPerimeter(0, 9)", Expected: "18\n"},
	12: {Call: "RetainFirstHalf(\"abcde\")", Expected: "ab\n"},
	13: {Call: "CamelToSnakeCase(\"simpleTestCase\")", Expected: "simple_Test_Case\n"},
	14: {Call: "DigitLen(255, 16)", Expected: "2\n"},
	15: {Call: "FirstWord(\"   spaced   \")", Expected: "spaced\n"},
	16: {Call: "FishAndChips(18)", Expected: "fish and chips\n"},
	17: {Call: "Gcd(84, 126)", Expected: "42\n"},
	18: {Call: "HashCode(\"\")", Expected: "\n"},
	19: {Call: "LastWord(\"   one    two   \")", Expected: "two\n"},
	20: {Call: "RepeatAlpha(\"A-b!\")", Expected: "A-bb!\n"},
	21: {Call: "\"banana bread\" \"a\" \"o\"", Expected: "bonono breod\n"},
	22: {Call: "\"  keep   this   short \"", Expected: "keep this short\n"},
	23: {Call: "\"  same    spaces  \"", Expected: "same    spaces\n"},
	24: {Call: "FindPrevPrime(100)", Expected: "97\n"},
	25: {Call: "FromTo(3, 1)", Expected: "03, 02, 01\n"},
	26: {Call: "IsCapitalized(\"Go Code\")", Expected: "true\n"},
	27: {Call: "Itoa(-10)", Expected: "-10\n"},
	28: {Call: "PrintMemory([10]byte{})", Expected: "00 00 00 00\n00 00 00 00\n00 00\n..........\n"},
	30: {Call: "ThirdTimeIsACharm(\"abcdefghi\")", Expected: "cfi\n"},
	31: {Call: "WeAreUnique(\"ab\", \"bc\")", Expected: "2\n"},
	32: {Call: "ZipString(\"aa  b\")", Expected: "2a2 1b\n"},
	33: {Call: "11", Expected: "28\n"},
	34: {Call: "CanJump([]uint{2, 0, 0})", Expected: "true\n"},
	35: {Call: "Chunk([]int{1, 2, 3}, 1)", Expected: "[[1] [2] [3]]\n"},
	36: {Call: "ConcatAlternate([]int{1, 2}, []int{3, 4, 5})", Expected: "[3 1 4 2 5]\n"},
	37: {Call: "ConcatSlice([]int{1, -2}, []int{-3, 4})", Expected: "[1 -2 -3 4]\n"},
	38: {Call: "64", Expected: "2*2*2*2*2*2\n"},
	39: {Call: "ab ba", Expected: "0\n"},
	40: {Call: "abca baa", Expected: "ab\n"},
	41: {Call: "\"ABC dEF\"", Expected: "abC deF\n"},
	42: {Call: "SaveAndMiss(\"abcdefgh\", 2)", Expected: "abef\n"},
	43: {Call: "aabb bcc", Expected: "abc\n"},
	44: {Call: "aa aba", Expected: "aa\n"},
	45: {Call: "FifthAndSkip(\"abcdefghijk\")", Expected: "abcde ghijk\n"},
	46: {Call: "NotDecimal(\"17\")", Expected: "17\n"},
	47: {Call: "RevConcatAlternate([]int{1, 2}, []int{3, 4, 5})", Expected: "[5 4 2 3 1]\n"},
	48: {Call: "Slice([]string{\"a\", \"b\", \"c\"}, 0, 1)", Expected: "[a]\n"},
	49: {Call: "\"[1, 4, 2, 3]\" 5", Expected: "Pairs with sum 5: [[0 1] [2 3]]\n"},
	50: {Call: "\"one two three\"", Expected: "three two one\n"},
	51: {Call: "\"  one   two three  \"", Expected: "two three one\n"},
	52: {Call: "WordFlip(\"  one   two \")", Expected: "two one\n"},
	53: {Call: "ItoaBase(31, 16)", Expected: "1F\n"},
	54: {Call: "-a", Expected: "00000000 00000000 00000000 00000001\n"},
	55: {Call: "orange", Expected: "orangeay\n"},
	56: {Call: "4", Expected: "(V-I)\nIV\n"},
	57: {Call: "\"{[]}\" \"[(])\"", Expected: "OK\nError\n"},
	58: {Call: "\"4 3 + 2 *\"", Expected: "14\n"},
	59: {Call: "\"++++++++[>++++++++<-]>+.\"", Expected: "A\n"},
	60: {Call: "\"(cat)\" \"cat dog cat\"", Expected: "1: cat\n2: cat\n"},
}

func (p Problem) GradingTests() []Test {
	tests := append([]Test(nil), p.Tests...)
	if (p.ID >= 1 && p.ID <= 5 || p.ID == 29) && len(tests) > 0 {
		tests = append(tests, Test{Call: `"unused argument" 42`, Expected: tests[0].Expected})
	}
	if p.ID == 6 {
		tests = append(tests, Test{Call: `CheckNumber("x0")`, Expected: "true\n"})
	}
	if hidden, ok := privateCases[p.ID]; ok {
		tests = append(tests, hidden)
	}
	return tests
}
