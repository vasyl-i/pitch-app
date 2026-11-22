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
        viewBox="0 0 17.2 16"
        fill="none"
        {...props}
    >
        <Path
            fill="url(#a)"
            d="M13.926 9.481a3.261 3.261 0 0 0-3.26 3.26c0 1.798 1.461 3.259 3.26 3.259 1.798 0 3.259-1.46 3.259-3.26V1.779A1.78 1.78 0 0 0 15.407 0H7.111a1.78 1.78 0 0 0-1.778 1.778v8.45a3.245 3.245 0 0 0-2.074-.746A3.261 3.261 0 0 0 0 12.74C0 14.539 1.46 16 3.26 16c1.798 0 3.258-1.46 3.258-3.26V5.63H16v4.598a3.246 3.246 0 0 0-2.074-.747Zm0 5.334a2.077 2.077 0 0 1-2.074-2.074c0-1.144.93-2.074 2.074-2.074 1.143 0 2.074.93 2.074 2.074 0 1.143-.93 2.074-2.074 2.074Zm-10.667 0a2.077 2.077 0 0 1-2.074-2.074c0-1.144.93-2.074 2.074-2.074 1.144 0 2.074.93 2.074 2.074 0 1.143-.93 2.074-2.074 2.074Zm3.26-10.37V1.777c0-.327.266-.593.592-.593h8.296c.327 0 .593.266.593.593v2.666H6.518Z"
        />
        <Defs>
            <LinearGradient
                id="a"
                x1={0}
                x2={17.185}
                y1={8}
                y2={8}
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
