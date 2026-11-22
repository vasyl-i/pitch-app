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
        viewBox="0 0 20 17"
        fill="none"
        {...props}
    >
        <Path
            fill="url(#a)"
            d="M19.336.666h-.333A3.339 3.339 0 0 0 15.669 4v6h-2.883c-1.767 0-3.277 1.324-3.437 3.011-.09.951.214 1.86.853 2.565a3.349 3.349 0 0 0 2.464 1.093h1A3.339 3.339 0 0 0 17 13.336V4c0-1.103.897-2 2-2h.333a.668.668 0 0 0 0-1.334l.003-.001ZM15.67 13.334c0 1.103-.897 2-2 2h-1c-1.103 0-2-.897-2-2s.897-2 2-2h3v2Z"
        />
        <Path
            fill="url(#b)"
            d="M11.668 0H.667a.668.668 0 0 0 0 1.334h11.001a.668.668 0 0 0 0-1.334Z"
        />
        <Path
            fill="url(#c)"
            d="M.667 13.334h4a.668.668 0 0 0 0-1.334h-4a.668.668 0 0 0 0 1.334Z"
        />
        <Path
            fill="url(#d)"
            d="M.667 7.334h6.667a.668.668 0 0 0 0-1.334H.667a.668.668 0 0 0 0 1.334Z"
        />
        <Defs>
            <LinearGradient
                id="a"
                x1={9.334}
                x2={20}
                y1={8.668}
                y2={8.668}
                gradientUnits="userSpaceOnUse"
            >
                <Stop stopColor="#fff" />
                <Stop offset={1} stopColor="#fff" stopOpacity={0.7} />
            </LinearGradient>
            <LinearGradient
                id="b"
                x1={0}
                x2={12.335}
                y1={0.667}
                y2={0.667}
                gradientUnits="userSpaceOnUse"
            >
                <Stop stopColor="#fff" />
                <Stop offset={1} stopColor="#fff" stopOpacity={0.7} />
            </LinearGradient>
            <LinearGradient
                id="c"
                x1={0}
                x2={5.334}
                y1={12.667}
                y2={12.667}
                gradientUnits="userSpaceOnUse"
            >
                <Stop stopColor="#fff" />
                <Stop offset={1} stopColor="#fff" stopOpacity={0.7} />
            </LinearGradient>
            <LinearGradient
                id="d"
                x1={0}
                x2={8.001}
                y1={6.667}
                y2={6.667}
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
