import * as React from "react"
import Svg, { SvgProps, Path } from "react-native-svg"
import { memo } from "react"
const SvgComponent = (props: SvgProps) => (
    <Svg
        width={24}
        height={24}
        fill="none"
        {...props}
    >
        <Path
            stroke="#F0F0F0"
            strokeLinecap="round"
            strokeLinejoin="round"
            d="m.5 8.5 8-8m-8 0 8 8"
        />
    </Svg>
)
const Memo = memo(SvgComponent)
export default Memo
