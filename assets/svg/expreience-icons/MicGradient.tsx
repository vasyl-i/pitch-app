import * as React from "react"
import Svg, {
    SvgProps,
    Path,
    Defs,
    LinearGradient,
    Stop,
} from "react-native-svg"
import { memo } from "react"
const SvgComponent = (props: SvgProps) => (
    <Svg
        width={24}
        height={24}
        viewBox="0 0 20 20"
        fill="none"
        {...props}
    >
        <Path
            fill="url(#a)"
            d="M0 19.31c0 .38.31.69.69.69a.68.68 0 0 0 .486-.203l2.12-2.12.444.22c.707.352 1.489.458 2.267.318.714-.13 1.397-.504 1.969-1.076l4.164-4.165.345.05c.369.056.676.08.965.08A6.557 6.557 0 0 0 20 6.552 6.557 6.557 0 0 0 13.45 0 6.557 6.557 0 0 0 6.9 6.552c0 .29.024.597.08.966l.05.345-4.16 4.162c-.573.573-.944 1.252-1.076 1.97a3.57 3.57 0 0 0 .318 2.268l.22.445-2.12 2.12a.698.698 0 0 0-.202.486L0 19.31ZM13.445 1.378a5.178 5.178 0 0 1 5.17 5.173 5.178 5.178 0 0 1-5.17 5.173A5.178 5.178 0 0 1 8.274 6.55a5.178 5.178 0 0 1 5.17-5.173Zm-9.688 11.7 3.717-3.717.461.72a6.646 6.646 0 0 0 1.979 1.98l.72.462-3.717 3.717a2.24 2.24 0 0 1-3.165-3.166l.005.005Z"
        />
        <Defs>
            <LinearGradient
                id="a"
                x1={0}
                x2={20}
                y1={10}
                y2={10}
                gradientUnits="userSpaceOnUse"
            >
                <Stop stopColor="#fff" />
                <Stop offset={1} stopColor="#fff" stopOpacity={0.7} />
            </LinearGradient>
        </Defs>
    </Svg>
)
const Memo = memo(SvgComponent)
export default Memo
