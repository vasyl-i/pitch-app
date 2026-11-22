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
            stroke="#F3FFA7"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={1.5}
            d="M19.175 4.125A23.847 23.847 0 0 1 10.34 6.66c-.688.06-1.386.09-2.09.09H7.5a4.5 4.5 0 0 0 0 9h.75c.704 0 1.402.03 2.09.09m0 0c.253.962.584 1.892.985 2.783.247.55.06 1.21-.463 1.511l-.657.38c-.551.318-1.26.117-1.527-.461a20.846 20.846 0 0 1-1.44-4.282m3.102.069a18.03 18.03 0 0 1-.59-4.59c0-1.586.205-3.124.59-4.59m0 9.18a23.848 23.848 0 0 1 8.835 2.535m0-14.25a23.913 23.913 0 0 1 1.014 5.395 24.334 24.334 0 0 1 0 3.46 23.912 23.912 0 0 1-1.394 6.52m.38-15.375A23.807 23.807 0 0 0 18.795 3m1.394 6.52a2.249 2.249 0 0 1 0 3.46"
        />
    </Svg>
)
const Memo = memo(SvgComponent)
export default Memo
