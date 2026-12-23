package problems

import "strings"

const printRune = "github.com/01-edu/z01.PrintRune"

// Restrictions from the checkpoint metadata where available, with trainer
// rules based on the exercise statements for the remaining tasks.
var rulesByID = [...]string{
	1:  "--allow-builtin " + printRune,
	2:  "--allow-builtin " + printRune,
	3:  "--allow-builtin " + printRune,
	4:  "--allow-builtin " + printRune,
	5:  "--allow-builtin " + printRune,
	8:  "--allow-builtin",
	9:  "--allow-builtin",
	10: "--allow-builtin",
	12: "--allow-builtin",
	13: "--allow-builtin",
	15: "--allow-builtin",
	18: "--allow-builtin",
	19: "--allow-builtin",
	20: "--allow-builtin",
	21: "--allow-builtin os.Args " + printRune,
	22: "--allow-builtin os.Args " + printRune,
	23: "--allow-builtin os.Args " + printRune,
	24: "--allow-builtin",
	25: "strconv.Itoa",
	26: "--allow-builtin",
	27: "--allow-builtin",
	28: "--allow-builtin unicode.IsGraphic " + printRune,
	29: printRune + ` --no-lit=\d{3},`,
	30: "--allow-builtin",
	31: "--allow-builtin strings.Contains",
	32: "--allow-builtin",
	33: "--allow-builtin os.Args strconv.Atoi fmt.Println " + printRune,
	34: "--allow-builtin",
	35: "--allow-builtin fmt.Println " + printRune,
	36: "--allow-builtin",
	37: "--allow-builtin",
	38: "--allow-builtin strconv.Atoi os.Args fmt.*",
	39: "--allow-builtin os.Args " + printRune,
	40: "--allow-builtin os.Args " + printRune,
	41: "--allow-builtin os.* " + printRune,
	42: "--allow-builtin",
	43: "--allow-builtin os.Args " + printRune,
	44: "--allow-builtin os.Args " + printRune,
	45: "--allow-builtin",
	46: "--allow-builtin math.Pow strconv.Itoa",
	47: "--allow-builtin",
	48: "--allow-builtin",
	49: "--allow-builtin os.Args fmt.* strings.* strconv.Atoi",
	50: "--allow-builtin os.Args " + printRune,
	51: "--allow-builtin os.Args " + printRune,
	52: "--allow-builtin strings.Split strings.TrimSpace",
	53: "--allow-builtin",
	54: "--allow-builtin os.* fmt.*",
	55: "--allow-builtin os.Args " + printRune,
	56: "--allow-builtin os.Args fmt.Printf",
	57: "--allow-builtin strconv.Atoi os.* fmt.* strings.Split",
	58: "--allow-builtin strconv.Atoi os.* fmt.* strings.Split",
	59: "--allow-builtin os.* " + printRune,
	60: "--allow-builtin fmt.Printf os.Args",
}

func (p Problem) Rules() []string {
	// An empty rule list disallows everything. nil is reserved for free Run.
	return append([]string{}, strings.Fields(rulesByID[p.ID])...)
}
