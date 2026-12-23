package problems

import "slices"

var topicIDs = []struct {
	name string
	ids  []int
}{
	{"Console output", []int{1, 2, 3, 4, 5, 28, 29}},
	{"Strings and runes", []int{6, 7, 8, 9, 10, 12, 13, 15, 18, 19, 20, 26, 30, 31, 32, 42, 45, 52}},
	{"Numbers and conversion", []int{11, 14, 16, 17, 24, 25, 27, 33, 38, 46, 53, 56}},
	{"Slices and algorithms", []int{34, 35, 36, 37, 47, 48, 49}},
	{"Command-line programs", []int{21, 22, 23, 39, 40, 41, 43, 44, 50, 51, 54, 55}},
	{"Parsing and interpreters", []int{57, 58, 59, 60}},
}

func Topic(id int) string {
	for _, topic := range topicIDs {
		if slices.Contains(topic.ids, id) {
			return topic.name
		}
	}
	return ""
}
