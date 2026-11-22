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
        viewBox="0 0 20 19"
        fill="none"
        {...props}
    >
        <Path
            fill="url(#a)"
            d="M10.485.012a9.922 9.922 0 0 0-7.448 2.81C1.107 4.696 0 7.387 0 10.21v1.127c0 3.217.363 5.208 2.34 7.145a.66.66 0 0 0 .467.19h2.526c1.103 0 2-.898 2-2v-4.668c0-1.103-.897-2-2-2h-4.03l.06-.72a8.62 8.62 0 0 1 2.656-5.551c1.73-1.65 4-2.5 6.401-2.387 4.277.2 7.725 3.534 8.194 7.922l.08.737h-4.027c-1.103 0-2 .897-2 2v4.668c0 1.103.897 2 2 2h2.527c.177 0 .34-.066.466-.19 1.98-1.936 2.34-3.928 2.34-7.145v-1.07C20 4.77 15.82.266 10.481.012h.004Zm-5.15 11.325c.367 0 .666.3.666.667v4.668c0 .367-.3.666-.666.666H3.078l-.201-.224C1.78 15.877 1.39 14.59 1.34 12.017l-.013-.68h4.008Zm13.329.68c-.054 2.57-.44 3.857-1.537 5.097l-.2.224H14.67a.668.668 0 0 1-.667-.666v-4.668c0-.367.3-.667.667-.667h4.007l-.013.68Z"
        />
        <Defs>
            <LinearGradient
                id="a"
                x1={0}
                x2={20}
                y1={9.337}
                y2={9.337}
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
