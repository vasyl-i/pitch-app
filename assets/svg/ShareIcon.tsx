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
            fill="#F0F0F0"
            d="M15.1 4.825V1.554L8.069 8.586l-.654-.654L14.446.899h-3.27V0H16v4.825h-.9Zm.9 7.904V8.286h-.9v4.416a2.402 2.402 0 0 1-2.398 2.399H3.298A2.402 2.402 0 0 1 .9 12.7V3.299A2.402 2.402 0 0 1 3.3.9h4.388V0H3.298A3.292 3.292 0 0 0 0 3.298v9.404A3.292 3.292 0 0 0 3.298 16h9.404C14.528 16 16 14.528 16 12.73Z"
        />
    </Svg>
)
const Memo = memo(SvgComponent)
export default Memo
