import * as React from "react"
import Svg, { SvgProps, Path } from "react-native-svg"
import { memo } from "react"
const SvgComponent = (props: SvgProps) => (
    <Svg
        width={24}
        height={24}
        viewBox="0 0 16 15"
        fill="none"
        {...props}
    >
        <Path
            fill="currentColor"
            d="M11.868 3.938 13.534.781a.532.532 0 1 0-.94-.496l-1.354 2.57-.875-1.498A2.74 2.74 0 0 0 8.003.01C7.03.01 6.15.51 5.65 1.343L.419 10.32a3.072 3.072 0 0 0 2.65 4.617h9.861a3.072 3.072 0 0 0 3.07-3.07v-.033c0-.543-.144-1.08-.419-1.549l-3.709-6.343-.004-.003Zm-.587 1.113 2.662 4.548H8.882l2.4-4.548ZM6.56 1.89c.306-.51.843-.814 1.437-.814.595 0 1.13.304 1.438.813l1.213 2.075L7.675 9.6H2.067L6.56 1.89H6.56Zm8.37 9.971a2.006 2.006 0 0 1-2.003 2.003h-9.86a2.006 2.006 0 0 1-2.003-2.003c0-.309.077-.62.22-.904l.146-.29h13.156l.144.304c.13.275.197.565.197.861v.033l.003-.004Z"
        />
    </Svg>
)
const Memo = memo(SvgComponent)
export default Memo
