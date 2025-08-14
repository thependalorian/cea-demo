
import type { Config } from "tailwindcss";

export default {
	darkMode: ["class"],
	content: [
		"./index.html",
		"./pages/**/*.{ts,tsx}",
		"./components/**/*.{ts,tsx}",
		"./app/**/*.{ts,tsx}",
		"./src/**/*.{ts,tsx}",
	],
	prefix: "",
	theme: {
		container: {
			center: true,
			padding: '2rem',
			screens: {
				'2xl': '1400px'
			}
		},
		extend: {
			colors: {
				border: 'hsl(var(--border))',
				input: 'hsl(var(--input))',
				ring: 'hsl(var(--ring))',
				background: 'hsl(var(--background))',
				foreground: 'hsl(var(--foreground))',
				primary: {
					DEFAULT: 'hsl(var(--primary))',
					foreground: 'hsl(var(--primary-foreground))'
				},
				secondary: {
					DEFAULT: 'hsl(var(--secondary))',
					foreground: 'hsl(var(--secondary-foreground))'
				},
				destructive: {
					DEFAULT: 'hsl(var(--destructive))',
					foreground: 'hsl(var(--destructive-foreground))'
				},
				muted: {
					DEFAULT: 'hsl(var(--muted))',
					foreground: 'hsl(var(--muted-foreground))'
				},
				accent: {
					DEFAULT: 'hsl(var(--accent))',
					foreground: 'hsl(var(--accent-foreground))'
				},
				popover: {
					DEFAULT: 'hsl(var(--popover))',
					foreground: 'hsl(var(--popover-foreground))'
				},
				card: {
					DEFAULT: 'hsl(var(--card))',
					foreground: 'hsl(var(--card-foreground))'
				},
				// Extended Color Palette
				purple: {
					DEFAULT: 'hsl(var(--purple))',
					foreground: 'hsl(var(--purple-foreground))'
				},
				teal: {
					DEFAULT: 'hsl(var(--teal))',
					foreground: 'hsl(var(--teal-foreground))'
				},
				orange: {
					DEFAULT: 'hsl(var(--orange))',
					foreground: 'hsl(var(--orange-foreground))'
				},
				pink: {
					DEFAULT: 'hsl(var(--pink))',
					foreground: 'hsl(var(--pink-foreground))'
				},
				success: {
					DEFAULT: 'hsl(var(--success))',
					foreground: 'hsl(var(--success-foreground))'
				},
				warning: {
					DEFAULT: 'hsl(var(--warning))',
					foreground: 'hsl(var(--warning-foreground))'
				},
				info: {
					DEFAULT: 'hsl(var(--info))',
					foreground: 'hsl(var(--info-foreground))'
				},
				// Buffr Brand Colors
				'midnight-forest': 'hsl(var(--midnight-forest))',
				'moss-green': 'hsl(var(--moss-green))',
				'spring-green': 'hsl(var(--spring-green))',
				'seafoam-blue': 'hsl(var(--seafoam-blue))',
				'sand-gray': 'hsl(var(--sand-gray))',
				// New Buffr Lend specific colors
				buffr: {
					background: 'hsl(var(--buffr-background))',
					foreground: 'hsl(var(--buffr-foreground))',
					primary: {
						DEFAULT: 'hsl(var(--buffr-primary))',
						foreground: 'hsl(var(--buffr-primary-foreground))'
					},
					secondary: {
						DEFAULT: 'hsl(var(--buffr-secondary))',
						foreground: 'hsl(var(--buffr-secondary-foreground))'
					},
					muted: {
						DEFAULT: 'hsl(var(--buffr-muted))',
						foreground: 'hsl(var(--buffr-muted-foreground))'
					},
					accent: {
						DEFAULT: 'hsl(var(--buffr-accent))',
						foreground: 'hsl(var(--buffr-accent-foreground))'
					},
					border: 'hsl(var(--buffr-border))',
					input: 'hsl(var(--buffr-input))',
					ring: 'hsl(var(--buffr-ring))',
					destructive: {
						DEFAULT: 'hsl(var(--buffr-destructive))',
						foreground: 'hsl(var(--buffr-destructive-foreground))'
					},
					success: {
						DEFAULT: 'hsl(var(--buffr-success))',
						foreground: 'hsl(var(--buffr-success-foreground))'
					},
					warning: {
						DEFAULT: 'hsl(var(--buffr-warning))',
						foreground: 'hsl(var(--buffr-warning-foreground))'
					},
					card: {
						DEFAULT: 'hsl(var(--buffr-card))',
						foreground: 'hsl(var(--buffr-card-foreground))'
					},
					popover: {
						DEFAULT: 'hsl(var(--buffr-popover))',
						foreground: 'hsl(var(--buffr-popover-foreground))'
					},
					sidebar: {
						DEFAULT: 'hsl(var(--buffr-sidebar-background))',
						foreground: 'hsl(var(--buffr-sidebar-foreground))',
						primary: 'hsl(var(--buffr-sidebar-primary))',
						'primary-foreground': 'hsl(var(--buffr-sidebar-primary-foreground))',
						accent: 'hsl(var(--buffr-sidebar-accent))',
						'accent-foreground': 'hsl(var(--buffr-sidebar-accent-foreground))',
						border: 'hsl(var(--buffr-sidebar-border))',
						ring: 'hsl(var(--buffr-sidebar-ring))'
					},
					chat: {
						user: 'hsl(var(--buffr-chat-user))',
						assistant: 'hsl(var(--buffr-chat-assistant))'
					}
				}
			},
			borderRadius: {
				lg: '16px', // Large card border radius
				md: '12px', // Card border radius
				sm: 'calc(var(--radius) - 4px)'
			},
			boxShadow: {
				'buffr-sm': '0px 0px 0px 4px rgba(148, 163, 184, 0.1)',
				'buffr-md': '0px 4px 32px 0px rgba(30, 58, 138, 0.3)',
				'buffr-lg': '0px 4px 40px 0px rgba(100, 116, 139, 0.4)',
			},
			backdropBlur: {
				buffr: '32px',
			},
			keyframes: {
				'accordion-down': {
					from: { height: '0' },
					to: { height: 'var(--radix-accordion-content-height)' }
				},
				'accordion-up': {
					from: { height: 'var(--radix-accordion-content-height)' },
					to: { height: '0' }
				},
				'pulse-slow': {
					'0%, 100%': { opacity: '0.6' },
					'50%': { opacity: '1' }
				},
				'fade-in': {
					'0%': { opacity: '0' },
					'100%': { opacity: '1' }
				},
				'fade-out': {
					'0%': { opacity: '1' },
					'100%': { opacity: '0' }
				},
				'slide-in-right': {
					'0%': { transform: 'translateX(100%)' },
					'100%': { transform: 'translateX(0)' }
				},
				'slide-in-left': {
					'0%': { transform: 'translateX(-100%)' },
					'100%': { transform: 'translateX(0)' }
				},
				'slide-out-right': {
					'0%': { transform: 'translateX(0)' },
					'100%': { transform: 'translateX(100%)' }
				},
				'typing': {
					'0%': { width: '0%' },
					'100%': { width: '100%' }
				},
			},
			animation: {
				'accordion-down': 'accordion-down 0.2s ease-out',
				'accordion-up': 'accordion-up 0.2s ease-out',
				'pulse-slow': 'pulse-slow 2s cubic-bezier(0.4, 0, 0.6, 1) infinite',
				'fade-in': 'fade-in 0.3s ease-out',
				'fade-out': 'fade-out 0.3s ease-out',
				'slide-in-right': 'slide-in-right 0.3s ease-out',
				'slide-in-left': 'slide-in-left 0.3s ease-out',
				'slide-out-right': 'slide-out-right 0.3s ease-out',
				'typing': 'typing 2s steps(40, end)',
			}
		}
	},
	plugins: [
		// eslint-disable-next-line @typescript-eslint/no-require-imports
		require("tailwindcss-animate"),
		// eslint-disable-next-line @typescript-eslint/no-require-imports
		require("@tailwindcss/typography"),
			// eslint-disable-next-line @typescript-eslint/no-require-imports
			require("@tailwindcss/forms"),
		// eslint-disable-next-line @typescript-eslint/no-require-imports
		require("daisyui")
	],
	// DaisyUI theme configured to read from existing CSS variables
		daisyui: {
			themes: [
				{
					buffr: {
					primary: "hsl(var(--primary))",
					"primary-content": "hsl(var(--primary-foreground))",
					secondary: "hsl(var(--secondary))",
					"secondary-content": "hsl(var(--secondary-foreground))",
					accent: "hsl(var(--accent))",
					"accent-content": "hsl(var(--accent-foreground))",
					neutral: "hsl(var(--card))",
					"neutral-content": "hsl(var(--card-foreground))",
					"base-100": "hsl(var(--background))",
					"base-content": "hsl(var(--foreground))",
					// Additional neutrals for cleaner light surfaces
					"base-200": "hsl(var(--muted))",
					"base-300": "hsl(var(--border))",
					info: "hsl(var(--info))",
					success: "hsl(var(--success))",
					warning: "hsl(var(--warning))",
					error: "hsl(var(--destructive))",
					border: "hsl(var(--border))",
				}
			},
				{
					ios: {
					primary: "hsl(var(--primary))",
					"primary-content": "hsl(var(--primary-foreground))",
					secondary: "hsl(var(--secondary))",
					"secondary-content": "hsl(var(--secondary-foreground))",
					accent: "hsl(var(--accent))",
					"accent-content": "hsl(var(--accent-foreground))",
					neutral: "hsl(var(--card))",
					"neutral-content": "hsl(var(--card-foreground))",
					"base-100": "#ffffff",
					"base-200": "#f5f5f7",
					"base-300": "#e5e7eb",
					"base-content": "#111827",
					info: "hsl(var(--info))",
					success: "hsl(var(--success))",
					warning: "hsl(var(--warning))",
					error: "hsl(var(--destructive))",
					border: "hsl(var(--border))",
					}
				},
			],
	},
} satisfies Config;
