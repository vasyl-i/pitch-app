import * as React from "react"
import Svg, { SvgProps, Path } from "react-native-svg"
import { memo } from "react"

/**
 * Two beamed notes, a 24×24 outline drawn like the other tab icons. The
 * stroke follows `color` (the tab bar's tint); `width`/`height` scale it.
 */
const SvgComponent = ({ color = "#F0F0F0", ...props }: SvgProps) => (
    <Svg
        width={24}
        height={24}
        viewBox="0 0 24 24"
        fill="none"
        {...props}
    >
        <Path
            stroke={color}
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={1.5}
            d="m9.223 8.75 10.5-3m-10.5 3V5l10.5-3v3.75m-10.5 3v6.553m10.5-9.553v6.553m0 0v3.75a2.25 2.25 0 0 1-1.631 2.163l-1.32.377a1.803 1.803 0 1 1-.99-3.467l2.31-.66a2.25 2.25 0 0 0 1.632-2.163Zm-10.5 3v3.75a2.25 2.25 0 0 1-1.632 2.163l-1.32.377a1.803 1.803 0 0 1-.99-3.467l2.31-.66a2.25 2.25 0 0 0 1.632-2.163Z"
        />
    </Svg>
)
export default memo(SvgComponent)
