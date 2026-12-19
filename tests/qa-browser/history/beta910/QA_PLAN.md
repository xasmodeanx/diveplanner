# Beta 9.10 · Where does NDL differ most?

Use Node 24, Python 3, Playwright and Chrome. Run `node --test tests/beta910.test.cjs`, then the [staged browser procedure](../beta94/QA_PLAN.md). Enter Settings → Pro → Compare readings. Open the question below the two readings.

1. **JB-101** · With the 9 m/min assumption check 108 of 296 pairs differ. Verify 183 capped and two surface pairs. The phases skip 38, 0, 26 and 121 readings respectively. Level has 144 equal and 96 higher readings. Stop to surface has no comparable readings. Match reference has 297 equal readings and no gap buttons. Current GF hides grouping.
2. **JB-102** · Choose Model tissue. T4 has 102 higher, 158 equal and zero lower. Select its largest gap. Check 1:44 and focus on the reading pair. Step between samples. The summary stays fixed. Changing the model updates the groups. Switching depth units preserves the comparison.
3. **JB-103** · Choose Dive phase. Tap the largest Level gap to reach 2:34. At sea level the Ascent button targets 10:58 with 96 vs 74 minutes. At GF high 75 it targets 11:06 with 71 vs 97. Use Tab and Enter at 320 px and 150% text. Verify focus and reading visibility without sideways scrolling. Repeat earlier controls, reload, missing page, private-mode synthetic fixture and guest links on both editions.

Ask a new reader which side is higher, whether the last phase agrees, and what a T number represents. Check on a physical phone with a screen reader before human acceptance.
