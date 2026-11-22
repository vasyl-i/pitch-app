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
        viewBox="0 0 16 16.5"
        fill="none"
        {...props}
    >
        <Path
            fill="url(#a)"
            d="M16 14.4v-12C16 1.077 14.923 0 13.6 0a2.403 2.403 0 0 0-2.4 2.4v2.272a2.389 2.389 0 0 0-3.2.49 2.398 2.398 0 0 0-3.2-.49V2.4C4.8 1.077 3.723 0 2.4 0A2.403 2.403 0 0 0 0 2.4v10.32c0 .85.237 1.68.687 2.403l.726 1.16a.532.532 0 0 0 .735.171.536.536 0 0 0 .17-.736l-.724-1.16a3.473 3.473 0 0 1-.528-1.838V2.4a1.333 1.333 0 1 1 2.667 0v5.867a2.403 2.403 0 0 0 2.686 2.38 2.663 2.663 0 0 0-.552 1.62 2.67 2.67 0 0 0 2.666 2.666h2.134V16a.534.534 0 0 0 1.066 0v-1.6a.534.534 0 0 0-.533-.533H8.533c-.882 0-1.6-.718-1.6-1.6 0-.883.718-1.6 1.6-1.6H11.2a3.738 3.738 0 0 1 3.733 3.733V16A.534.534 0 0 0 16 16v-1.6ZM7.467 8.267a1.333 1.333 0 1 1-2.667 0v-1.6a1.333 1.333 0 1 1 2.667 0v1.6Zm3.733 0a1.333 1.333 0 1 1-2.667 0v-1.6a1.333 1.333 0 1 1 2.667 0v1.6Zm3.733 3.123a4.797 4.797 0 0 0-3.106-1.744c.275-.392.44-.867.44-1.38V2.4a1.333 1.333 0 1 1 2.666 0v8.99Z"
        />
        <Defs>
            <LinearGradient
                id="a"
                x1={0}
                x2={16}
                y1={8.267}
                y2={8.267}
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
