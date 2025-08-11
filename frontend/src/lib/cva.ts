// Simple class variance authority implementation
export type VariantProps<T extends (...args: any) => any> = Omit<
  Parameters<T>[0],
  'class' | 'className'
>

export function cva(
  base: string,
  config?: {
    variants?: Record<string, Record<string, string>>
    defaultVariants?: Record<string, string>
  }
) {
  return (props?: Record<string, any>) => {
    if (!config) return base

    let result = base

    if (config.variants && props) {
      Object.keys(config.variants).forEach(variant => {
        const value = props[variant] || config.defaultVariants?.[variant]
        if (value && config.variants?.[variant]?.[value]) {
          result += ` ${config.variants[variant][value]}`
        }
      })
    }

    return result
  }
}