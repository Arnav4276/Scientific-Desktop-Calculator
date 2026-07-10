import customtkinter as ctk
import math
from datetime import date
import re

# ==========================================
# UNIVERSAL CONVERSION DICTIONARY
# ==========================================
CONVERSION_RATES = {
    "Currency": {"USD": 1, "EUR": 0.92, "GBP": 0.79, "INR": 83.12, "JPY": 150.4},
    "Volume": {"Liters": 1, "Milliliters": 1000, "Gallons (US)": 0.264172, "Cups": 4.22675, "Cubic Meters": 0.001},
    "Length": {"Meters": 1, "Kilometers": 0.001, "Centimeters": 100, "Millimeters": 1000, "Miles": 0.000621371, "Feet": 3.28084, "Inches": 39.3701},
    "Weight and mass": {"Kilograms": 1, "Grams": 1000, "Pounds": 2.20462, "Ounces": 35.274},
    "Temperature": {"Celsius": 1, "Fahrenheit": 1, "Kelvin": 1}, 
    "Energy": {"Joules": 1, "Kilojoules": 0.001, "Calories": 0.239006, "Kilocalories": 0.000239006},
    "Area": {"Square Meters": 1, "Hectares": 0.0001, "Acres": 0.000247105, "Square Feet": 10.7639},
    "Speed": {"Meters/Sec": 1, "Km/h": 3.6, "Mph": 2.23694, "Knots": 1.94384},
    "Time": {"Seconds": 1, "Minutes": 0.0166667, "Hours": 0.000277778, "Days": 1.1574e-5},
    "Power": {"Watts": 1, "Kilowatts": 0.001, "Horsepower": 0.00134102},
    "Data": {"Bytes": 1, "Kilobytes": 0.000976562, "Megabytes": 9.5367e-7, "Gigabytes": 9.3132e-10},
    "Pressure": {"Pascals": 1, "Bar": 1e-5, "PSI": 0.000145038, "Atmospheres": 9.8692e-6},
    "Angle": {"Degrees": 1, "Radians": 0.0174533, "Gradians": 1.11111}
}

# ==========================================
# SIDEBAR ICONS MAPPING
# ==========================================
ICON_MAP = {
    "Standard": "🖩",
    "Scientific": "⚗",
    "Programmer": "</>",
    "Date calculation": "📅",
    "Currency": "💱",
    "Volume": "🧊",
    "Length": "📏",
    "Weight and mass": "⚖",
    "Temperature": "🌡",
    "Energy": "🔥",
    "Area": "▦",
    "Speed": "🏃",
    "Time": "🕒",
    "Power": "⚡",
    "Data": "💾",
    "Pressure": "⏲",
    "Angle": "📐"
}


# ==========================================
# MAIN CALCULATOR FRAME
# ==========================================
class MainCalculatorFrame(ctk.CTkFrame):
    def __init__(self, master, app, history_callback, mode="Standard", **kwargs):
        super().__init__(master, **kwargs)
        self.app = app
        self.mode = mode
        self.history_callback = history_callback
        self.configure(fg_color="transparent")
        
        self.current_value = "0"
        self.previous_value = ""
        self.operator = ""
        self.history_expression = ""
        self.new_input = True
        self.error_state = False

        self.setup_ui()

    def get_buttons(self):
        if self.mode == "Scientific":
            return [
                ['sin', 'cos', 'tan', 'π', 'e'],
                ['asin', 'acos', 'atan', 'mod', 'exp'],
                ['x^y', '10^x', 'log', 'ln', 'n!'],
                ['√x', 'CE', 'C', '⌫', '÷'],
                ['x²', '7', '8', '9', '×'],
                ['¹/x', '4', '5', '6', '-'],
                ['|x|', '1', '2', '3', '+'],
                ['+/-', '0', '.', '00', '=']
            ]
        else:
            return [
                ['%', 'CE', 'C', '⌫'],
                ['¹/x', 'x²', '²√x', '÷'],
                ['7', '8', '9', '×'],
                ['4', '5', '6', '-'],
                ['1', '2', '3', '+'],
                ['+/-', '0', '.', '=']
            ]

    def setup_ui(self):
        self.grid_rowconfigure(2, weight=1)
        self.grid_columnconfigure(0, weight=1)

        display_frame = ctk.CTkFrame(self, fg_color="transparent")
        display_frame.grid(row=0, column=0, sticky="nsew", padx=15, pady=(0, 10))
        
        self.history_label = ctk.CTkLabel(display_frame, text="", font=("Segoe UI", 14), text_color=self.app.secondary_text_color, anchor="e")
        self.history_label.pack(fill="x")

        self.display_label = ctk.CTkLabel(display_frame, text="0", font=("Segoe UI", 48, "bold"), text_color=self.app.text_color, anchor="e")
        self.display_label.pack(fill="both", expand=True)

        grid_frame = ctk.CTkFrame(self, fg_color="transparent")
        grid_frame.grid(row=2, column=0, sticky="nsew", padx=2, pady=2)
        
        buttons = self.get_buttons()
        for r_idx, row in enumerate(buttons):
            grid_frame.rowconfigure(r_idx, weight=1)
            for c_idx, text in enumerate(row):
                grid_frame.columnconfigure(c_idx, weight=1)
                
                is_num = text in ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9', '.', '00', '+/-']
                is_op = text in ['÷', '×', '-', '+', '=', 'mod', 'x^y']
                
                bg_color = self.app.btn_number_color if is_num else self.app.btn_operator_color
                hover_color = self.app.btn_hover_color if is_num else self.app.btn_operator_hover_color
                text_col = self.app.text_color
                
                if is_op and text != '=': text_col = self.app.operator_color
                
                if text == '=':
                    bg_color = self.app.btn_equals_color
                    hover_color = self.app.btn_equals_hover
                    text_col = "#FFFFFF"

                font_size = 18 if len(text) > 2 else 22
                if text == '=': font_size = 26

                btn = ctk.CTkButton(
                    grid_frame, text=text, font=("Segoe UI", font_size),
                    fg_color=bg_color, text_color=text_col, hover_color=hover_color,
                    corner_radius=6, command=lambda t=text: self.on_button_click(t)
                )
                btn.grid(row=r_idx, column=c_idx, sticky="nsew", padx=2, pady=2)

    def check_error_state(self):
        if self.error_state:
            self.current_value = "0"
            self.error_state = False
            self.new_input = True

    def on_button_click(self, char):
        self.check_error_state()

        if char in ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9', '00']:
            if self.new_input or self.current_value == "0":
                self.current_value = char if char != '00' else '0'
                self.new_input = False
            else:
                self.current_value += char
        elif char == '.':
            if self.new_input:
                self.current_value = "0."
                self.new_input = False
            elif '.' not in self.current_value:
                self.current_value += '.'
        elif char == '⌫':
            if not self.new_input:
                self.current_value = self.current_value[:-1]
                if self.current_value in ["", "-", "Error"]:
                    self.current_value = "0"
                    self.new_input = True
        elif char == 'C':
            self.current_value = "0"
            self.previous_value = ""
            self.operator = ""
            self.history_expression = ""
            self.new_input = True
        elif char == 'CE':
            self.current_value = "0"
            self.new_input = True
        elif char == '+/-':
            if self.current_value != "0":
                self.current_value = self.current_value[1:] if self.current_value.startswith('-') else '-' + self.current_value
        elif char in ['π', 'e']:
            self.current_value = str(math.pi if char == 'π' else math.e)
            self.new_input = True
        elif char in ['+', '-', '×', '÷', 'mod', 'x^y']:
            if self.operator and not self.new_input: self.calculate()
            self.previous_value = self.current_value
            self.operator = char
            self.history_expression = f"{self.previous_value} {self.operator}"
            self.new_input = True
        elif char == '=':
            if self.operator:
                old_expr = f"{self.previous_value} {self.operator} {self.current_value} ="
                self.calculate()
                self.history_expression = old_expr
                if not self.error_state: self.history_callback(old_expr, self.current_value)
                self.operator = ""
                self.new_input = True
        else:
            self.apply_unary(char)

        self.update_display()

    def apply_unary(self, operation):
        try:
            val = float(self.current_value)
            res = 0
            if operation == '%': res = val / 100
            elif operation == '¹/x': res = 1 / val
            elif operation == 'x²': res = val ** 2
            elif operation in ['²√x', '√x']: res = math.sqrt(val)
            elif operation == 'sin': res = math.sin(math.radians(val))
            elif operation == 'cos': res = math.cos(math.radians(val))
            elif operation == 'tan': res = math.tan(math.radians(val))
            elif operation == 'asin': res = math.degrees(math.asin(val))
            elif operation == 'acos': res = math.degrees(math.acos(val))
            elif operation == 'atan': res = math.degrees(math.atan(val))
            elif operation == 'log': res = math.log10(val)
            elif operation == 'ln': res = math.log(val)
            elif operation == 'n!': res = math.factorial(int(val))
            elif operation == '|x|': res = abs(val)
            elif operation == '10^x': res = 10 ** val
            elif operation == 'exp': res = math.exp(val)
            
            self.current_value = self.format_number(res)
            self.new_input = True
        except Exception:
            self.set_error("Error")

    def calculate(self):
        try:
            prev = float(self.previous_value)
            curr = float(self.current_value)
            res = 0
            if self.operator == '+': res = prev + curr
            elif self.operator == '-': res = prev - curr
            elif self.operator == '×': res = prev * curr
            elif self.operator == '÷':
                if curr == 0: return self.set_error("Cannot divide by zero")
                res = prev / curr
            elif self.operator == 'mod': res = prev % curr
            elif self.operator == 'x^y': res = prev ** curr
            
            self.current_value = self.format_number(res)
            self.previous_value = self.current_value
        except Exception:
            self.set_error("Error")

    def set_error(self, msg):
        self.current_value = msg
        self.error_state = True
        self.new_input = True

    def format_number(self, num):
        if abs(num) > 1e12 or (abs(num) < 1e-6 and num != 0): return f"{num:.6e}"
        if num == int(num): return str(int(num))
        return f"{num:.10f}".rstrip('0').rstrip('.')

    def update_display(self):
        self.display_label.configure(text=self.current_value)
        self.history_label.configure(text=self.history_expression)


# ==========================================
# PROGRAMMER CALCULATOR FRAME
# ==========================================
class ProgrammerCalculatorFrame(ctk.CTkFrame):
    def __init__(self, master, app, **kwargs):
        super().__init__(master, **kwargs)
        self.app = app
        self.configure(fg_color="transparent")
        self.value = 0
        self.setup_ui()

    def setup_ui(self):
        self.grid_columnconfigure(0, weight=1)
        self.grid_rowconfigure(2, weight=1)
        
        display_frame = ctk.CTkFrame(self, fg_color="transparent")
        display_frame.grid(row=0, column=0, sticky="nsew", padx=15, pady=10)
        self.main_display = ctk.CTkLabel(display_frame, text="0", font=("Segoe UI", 48, "bold"), text_color=self.app.text_color, anchor="e")
        self.main_display.pack(fill="x")
        
        bases_frame = ctk.CTkFrame(self, fg_color=self.app.display_bg)
        bases_frame.grid(row=1, column=0, sticky="nsew", padx=15, pady=5)
        
        self.base_labels = {}
        for base in ["HEX", "DEC", "OCT", "BIN"]:
            row = ctk.CTkFrame(bases_frame, fg_color="transparent")
            row.pack(fill="x", pady=2, padx=5)
            ctk.CTkLabel(row, text=base, width=40, anchor="w", font=("Segoe UI", 12, "bold"), text_color=self.app.operator_color).pack(side="left")
            val_lbl = ctk.CTkLabel(row, text="0", anchor="w", font=("Segoe UI", 12), text_color=self.app.text_color)
            val_lbl.pack(side="left", padx=10)
            self.base_labels[base] = val_lbl

        grid_frame = ctk.CTkFrame(self, fg_color="transparent")
        grid_frame.grid(row=2, column=0, sticky="nsew", padx=2, pady=2)
        
        buttons = [
            ['LSH', 'RSH', 'OR', 'XOR', 'NOT', 'AND'],
            ['A', 'B', '7', '8', '9', 'C'],
            ['C', 'D', '4', '5', '6', '⌫'],
            ['E', 'F', '1', '2', '3', '+/-'],
            ['(', ')', '0', '00', '.', '='] 
        ]
        
        for r_idx, row in enumerate(buttons):
            grid_frame.rowconfigure(r_idx, weight=1)
            for c_idx, text in enumerate(row):
                grid_frame.columnconfigure(c_idx, weight=1)
                btn = ctk.CTkButton(grid_frame, text=text, font=("Segoe UI", 18), 
                                    fg_color=self.app.btn_number_color, text_color=self.app.text_color,
                                    hover_color=self.app.btn_hover_color, corner_radius=6,
                                    command=lambda t=text: self.on_click(t))
                btn.grid(row=r_idx, column=c_idx, sticky="nsew", padx=2, pady=2)

    def on_click(self, char):
        if char in "0123456789": self.value = int(str(self.value) + char) if self.value != 0 else int(char)
        elif char == '⌫':
            s_val = str(self.value)[:-1]
            self.value = int(s_val) if s_val else 0
        elif char == 'C': self.value = 0
        elif char == 'NOT': self.value = ~self.value
        elif char == 'LSH': self.value = self.value << 1
        elif char == 'RSH': self.value = self.value >> 1
            
        self.update_display()
        
    def update_display(self):
        v = self.value
        self.main_display.configure(text=str(v))
        self.base_labels["DEC"].configure(text=str(v))
        self.base_labels["HEX"].configure(text=hex(v)[2:].upper())
        self.base_labels["OCT"].configure(text=oct(v)[2:])
        try: self.base_labels["BIN"].configure(text=bin(v)[2:])
        except ValueError: self.base_labels["BIN"].configure(text="Error")


# ==========================================
# DATE CALCULATOR FRAME
# ==========================================
class DateCalculatorFrame(ctk.CTkFrame):
    def __init__(self, master, app, **kwargs):
        super().__init__(master, **kwargs)
        self.app = app
        self.configure(fg_color="transparent")
        
        lbl = ctk.CTkLabel(self, text="Difference between dates", font=("Segoe UI", 20, "bold"), text_color=app.text_color)
        lbl.pack(pady=(20, 30))

        ctk.CTkLabel(self, text="From Date", font=("Segoe UI", 14), text_color=app.secondary_text_color).pack(anchor="w", padx=40)
        frame1 = ctk.CTkFrame(self, fg_color="transparent")
        frame1.pack(fill="x", padx=40, pady=(5, 20))
        
        self.y1 = ctk.CTkComboBox(frame1, values=[str(y) for y in range(1900, 2100)], width=100)
        self.y1.set("2024")
        self.y1.pack(side="left", padx=5)
        self.m1 = ctk.CTkComboBox(frame1, values=[str(m) for m in range(1, 13)], width=70)
        self.m1.set("1")
        self.m1.pack(side="left", padx=5)
        self.d1 = ctk.CTkComboBox(frame1, values=[str(d) for d in range(1, 32)], width=70)
        self.d1.set("1")
        self.d1.pack(side="left", padx=5)

        ctk.CTkLabel(self, text="To Date", font=("Segoe UI", 14), text_color=app.secondary_text_color).pack(anchor="w", padx=40)
        frame2 = ctk.CTkFrame(self, fg_color="transparent")
        frame2.pack(fill="x", padx=40, pady=(5, 30))
        
        self.y2 = ctk.CTkComboBox(frame2, values=[str(y) for y in range(1900, 2100)], width=100)
        self.y2.set("2024")
        self.y2.pack(side="left", padx=5)
        self.m2 = ctk.CTkComboBox(frame2, values=[str(m) for m in range(1, 13)], width=70)
        self.m2.set("12")
        self.m2.pack(side="left", padx=5)
        self.d2 = ctk.CTkComboBox(frame2, values=[str(d) for d in range(1, 32)], width=70)
        self.d2.set("31")
        self.d2.pack(side="left", padx=5)

        btn = ctk.CTkButton(self, text="Calculate Difference", font=("Segoe UI", 16), fg_color=app.btn_equals_color, command=self.calculate)
        btn.pack(pady=10)
        
        self.res_lbl = ctk.CTkLabel(self, text="", font=("Segoe UI", 24, "bold"), text_color=app.accent_color)
        self.res_lbl.pack(pady=30)

    def calculate(self):
        try:
            date1 = date(int(self.y1.get()), int(self.m1.get()), int(self.d1.get()))
            date2 = date(int(self.y2.get()), int(self.m2.get()), int(self.d2.get()))
            delta = abs(date2 - date1).days
            years, remainder = divmod(delta, 365)
            months, days = divmod(remainder, 30)
            
            res_str = f"{delta} Total Days\n\n"
            if years: res_str += f"{years} Years, "
            if months: res_str += f"{months} Months, "
            res_str += f"{days} Days"
            self.res_lbl.configure(text=res_str)
        except ValueError:
            self.res_lbl.configure(text="Invalid Date Combination")


# ==========================================
# UNIVERSAL CONVERTER FRAME
# ==========================================
class GenericConverterFrame(ctk.CTkFrame):
    def __init__(self, master, app, category="Length", **kwargs):
        super().__init__(master, **kwargs)
        self.app = app
        self.category = category
        self.units = CONVERSION_RATES.get(category, {"Unit": 1})
        self.unit_names = list(self.units.keys())
        
        self.input_val = "0"
        self.configure(fg_color="transparent")
        self.setup_ui()

    def setup_ui(self):
        self.grid_rowconfigure(2, weight=1)
        self.grid_columnconfigure(0, weight=1)

        display_frame = ctk.CTkFrame(self, fg_color="transparent")
        display_frame.grid(row=0, column=0, sticky="nsew", padx=20, pady=20)
        
        self.combo1 = ctk.CTkComboBox(display_frame, values=self.unit_names, font=("Segoe UI", 16), command=self.convert)
        self.combo1.set(self.unit_names[0])
        self.combo1.pack(anchor="w", pady=5)
        self.val1_lbl = ctk.CTkLabel(display_frame, text="0", font=("Segoe UI", 36, "bold"), text_color=self.app.text_color)
        self.val1_lbl.pack(anchor="w")

        self.combo2 = ctk.CTkComboBox(display_frame, values=self.unit_names, font=("Segoe UI", 16), command=self.convert)
        self.combo2.set(self.unit_names[1] if len(self.unit_names)>1 else self.unit_names[0])
        self.combo2.pack(anchor="w", pady=(20, 5))
        self.val2_lbl = ctk.CTkLabel(display_frame, text="0", font=("Segoe UI", 36, "bold"), text_color=self.app.secondary_text_color)
        self.val2_lbl.pack(anchor="w")

        grid_frame = ctk.CTkFrame(self, fg_color="transparent")
        grid_frame.grid(row=2, column=0, sticky="nsew", padx=2, pady=2)
        
        buttons = [['7','8','9'], ['4','5','6'], ['1','2','3'], ['.','0','⌫'], ['C', 'CE']]
        
        for r, row in enumerate(buttons):
            grid_frame.rowconfigure(r, weight=1)
            for c, text in enumerate(row):
                grid_frame.columnconfigure(c, weight=1)
                btn = ctk.CTkButton(grid_frame, text=text, font=("Segoe UI", 20),
                                    fg_color=self.app.btn_number_color, text_color=self.app.text_color,
                                    hover_color=self.app.btn_hover_color, corner_radius=6,
                                    command=lambda t=text: self.on_keypad(t))
                btn.grid(row=r, column=c, sticky="nsew", padx=2, pady=2)

    def on_keypad(self, char):
        if char in '0123456789': self.input_val = char if self.input_val == "0" else self.input_val + char
        elif char == '.':
            if '.' not in self.input_val: self.input_val += '.'
        elif char == '⌫': self.input_val = self.input_val[:-1] if len(self.input_val) > 1 else "0"
        elif char in ('C', 'CE'): self.input_val = "0"
            
        self.val1_lbl.configure(text=self.input_val)
        self.convert()

    def convert(self, *_):
        try:
            val = float(self.input_val)
            u1, u2 = self.combo1.get(), self.combo2.get()
            
            if self.category == "Temperature":
                if u1 == "Celsius": base_k = val + 273.15
                elif u1 == "Fahrenheit": base_k = (val - 32) * 5/9 + 273.15
                else: base_k = val
                
                if u2 == "Celsius": res = base_k - 273.15
                elif u2 == "Fahrenheit": res = (base_k - 273.15) * 9/5 + 32
                else: res = base_k
            else:
                res = (val / self.units[u1]) * self.units[u2]
                
            fmt = f"{res:.6g}" if abs(res) < 1e-4 or abs(res) > 1e6 else f"{res:.4f}".rstrip('0').rstrip('.')
            if fmt == "": fmt = "0"
            self.val2_lbl.configure(text=fmt)
        except Exception:
            self.val2_lbl.configure(text="Error")


# ==========================================
# MAIN APPLICATION
# ==========================================
class Calculator(ctk.CTk):
    def __init__(self):
        super().__init__()

        self.title("Calculator")
        self.geometry("450x700")
        self.minsize(360, 600)
        
        self.bg_color = "#1E1E1E"          
        self.display_bg = "#1E1E1E"        
        self.btn_operator_color = "#2D2D2D"
        self.btn_number_color = "#353535"
        self.btn_hover_color = "#404040" 
        self.btn_operator_hover_color = "#3A3A3A"
        self.btn_equals_color = "#0078D7"   
        self.btn_equals_hover = "#005A9E"
        self.accent_color = "#4CC2FF"
        self.operator_color = "#4CC2FF"
        self.text_color = "#FFFFFF"
        self.secondary_text_color = "#A0A0A0"
        
        ctk.set_appearance_mode("dark")
        self.configure(fg_color=self.bg_color)

        self.nav_open = False
        self.history_open = False
        self.is_wide = False
        self.history_data = []
        self.frames = {}

        self.setup_ui()
        self.bind("<Configure>", self.on_resize)
        
        self.bind_all("<Button-1>", self.on_global_click, add="+")

    def setup_ui(self):
        self.grid_rowconfigure(1, weight=1)
        self.grid_columnconfigure(1, weight=1)

        self.header_frame = ctk.CTkFrame(self, fg_color="transparent", height=45)
        self.header_frame.grid(row=0, column=0, columnspan=3, sticky="ew", padx=10, pady=5)
        self.header_frame.pack_propagate(False)
        
        self.menu_btn = ctk.CTkButton(self.header_frame, text="≡", font=("Segoe UI", 24), text_color=self.text_color, 
                                      width=40, fg_color="transparent", hover_color=self.btn_operator_hover_color, 
                                      command=self.toggle_nav)
        self.menu_btn.pack(side="left")
        
        self.mode_label = ctk.CTkLabel(self.header_frame, text="Standard", font=("Segoe UI", 18, "bold"), text_color=self.text_color)
        self.mode_label.pack(side="left", padx=15)
        
        self.history_btn = ctk.CTkButton(self.header_frame, text="⟲", font=("Segoe UI", 22), text_color=self.text_color,
                                         width=40, fg_color="transparent", hover_color=self.btn_operator_hover_color,
                                         command=self.toggle_history)
        self.history_btn.pack(side="right")

        self.nav_sidebar = ctk.CTkScrollableFrame(self, width=240, fg_color="#252526", corner_radius=0)
        nav_items = [
            ("Calculator", ["Standard", "Scientific", "Programmer", "Date calculation"]),
            ("Converter", list(CONVERSION_RATES.keys()))
        ]
        
        for section, items in nav_items:
            lbl = ctk.CTkLabel(self.nav_sidebar, text=section, font=("Segoe UI", 14, "bold"), text_color=self.text_color, anchor="w")
            lbl.pack(fill="x", padx=10, pady=(15, 5))
            for item in items:
                # Get mapped symbol
                icon = ICON_MAP.get(item, "•")
                spacing = "   " if len(icon) == 1 else "  " # Account for text width difference
                
                btn = ctk.CTkButton(self.nav_sidebar, text=f"{icon}{spacing}{item}", font=("Segoe UI", 15), text_color=self.text_color,
                                    fg_color="transparent", hover_color=self.btn_operator_hover_color, anchor="w",
                                    command=lambda m=item, s=section: self.switch_mode(m, s))
                btn.pack(fill="x", padx=5, pady=2)

        self.content_frame = ctk.CTkFrame(self, fg_color="transparent")
        self.content_frame.grid(row=1, column=1, sticky="nsew")
        self.content_frame.grid_rowconfigure(0, weight=1)
        self.content_frame.grid_columnconfigure(0, weight=1)

        self.switch_mode("Standard", "Calculator")

        self.history_sidebar = ctk.CTkFrame(self, width=280, fg_color="#252526", corner_radius=0)
        self.history_sidebar.grid_rowconfigure(1, weight=1)
        self.history_sidebar.grid_columnconfigure(0, weight=1)
        
        tabs_frame = ctk.CTkFrame(self.history_sidebar, fg_color="transparent")
        tabs_frame.grid(row=0, column=0, sticky="ew", pady=(10, 5))
        
        ctk.CTkLabel(tabs_frame, text="History", font=("Segoe UI", 16, "bold"), text_color=self.accent_color).pack(side="left", padx=15)
        
        self.clear_history_btn = ctk.CTkButton(tabs_frame, text="🗑 Clear", width=60, height=28, 
                                               font=("Segoe UI", 12), text_color=self.text_color,
                                               fg_color="transparent", hover_color=self.btn_operator_hover_color,
                                               command=self.clear_history)
        self.clear_history_btn.pack(side="right", padx=15)
        
        self.history_list_frame = ctk.CTkScrollableFrame(self.history_sidebar, fg_color="transparent")
        self.history_list_frame.grid(row=1, column=0, sticky="nsew")
        self.no_history_label = ctk.CTkLabel(self.history_list_frame, text="There's no history yet.", text_color=self.secondary_text_color)
        self.no_history_label.pack(pady=20)

    def clear_history(self):
        self.history_data.clear()
        for widget in self.history_list_frame.winfo_children():
            if widget != self.no_history_label:
                widget.destroy()
        self.no_history_label.pack(pady=20)

    def on_global_click(self, event):
        if not self.nav_open and (self.is_wide or not self.history_open): return
        try:
            x, y = self.winfo_pointerx(), self.winfo_pointery()
            clicked_widget = self.winfo_containing(x, y)
            
            if self.nav_open:
                if not self._is_descendant(clicked_widget, self.nav_sidebar) and not self._is_descendant(clicked_widget, self.menu_btn):
                    self.toggle_nav()
                    
            if not self.is_wide and self.history_open:
                if not self._is_descendant(clicked_widget, self.history_sidebar) and not self._is_descendant(clicked_widget, self.history_btn):
                    self.toggle_history()
        except Exception: pass

    def _is_descendant(self, widget, parent):
        try:
            while widget:
                if widget == parent: return True
                widget = widget.master
        except AttributeError: pass
        return False

    def switch_mode(self, mode, section="Calculator"):
        self.mode_label.configure(text=mode)
        if self.nav_open: self.toggle_nav() 
        
        for frame in self.frames.values(): frame.grid_remove()
            
        if mode not in self.frames:
            if mode in ["Standard", "Scientific"]: self.frames[mode] = MainCalculatorFrame(self.content_frame, self, self.add_history_item, mode=mode)
            elif mode == "Programmer": self.frames[mode] = ProgrammerCalculatorFrame(self.content_frame, self)
            elif mode == "Date calculation": self.frames[mode] = DateCalculatorFrame(self.content_frame, self)
            elif section == "Converter": self.frames[mode] = GenericConverterFrame(self.content_frame, self, category=mode)
                
        self.frames[mode].grid(row=0, column=0, sticky="nsew")

    def toggle_nav(self):
        self.nav_open = not self.nav_open
        if self.nav_open:
            self.nav_sidebar.place(in_=self.content_frame, relx=0, rely=0, relheight=1.0, anchor="nw")
            self.nav_sidebar.lift()
        else:
            self.nav_sidebar.place_forget()

    def toggle_history(self):
        self.history_open = not self.history_open
        if self.history_open:
            if self.is_wide: self.history_sidebar.grid(row=1, column=2, sticky="nsew", padx=(5, 0))
            else:
                self.history_sidebar.place(in_=self.content_frame, relx=1.0, rely=0.0, relheight=1.0, anchor="ne")
                self.history_sidebar.lift()
        else:
            self.history_sidebar.grid_remove()
            self.history_sidebar.place_forget()

    def add_history_item(self, expression, result):
        if len(self.history_data) == 0: self.no_history_label.pack_forget()
            
        self.history_data.append((expression, result))
        item_frame = ctk.CTkFrame(self.history_list_frame, fg_color="transparent")
        item_frame.pack(fill="x", pady=5, padx=5, anchor="e")
        
        ctk.CTkLabel(item_frame, text=expression, font=("Segoe UI", 12), text_color=self.secondary_text_color, anchor="e").pack(fill="x", anchor="e")
        ctk.CTkLabel(item_frame, text=result, font=("Segoe UI", 20, "bold"), text_color=self.text_color, anchor="e").pack(fill="x", anchor="e")

    def on_resize(self, event):
        if event.widget != self: return
        
        current_is_wide = self.winfo_width() > 700 
        if current_is_wide != self.is_wide:
            self.is_wide = current_is_wide
            
            if self.is_wide:
                self.history_sidebar.place_forget()
                if not self.history_open: self.history_open = True
                self.history_sidebar.grid(row=1, column=2, sticky="nsew", padx=(5, 0))
                self.history_btn.configure(text_color=self.secondary_text_color)
            else:
                self.history_sidebar.grid_remove()
                self.history_btn.configure(text_color=self.text_color)
                if self.history_open:
                    self.history_sidebar.place(in_=self.content_frame, relx=1.0, rely=0.0, relheight=1.0, anchor="ne")
                    self.history_sidebar.lift()


if __name__ == "__main__":
    app = Calculator()
    app.mainloop()