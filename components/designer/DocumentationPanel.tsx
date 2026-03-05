"use client";

import React, { useState, useMemo } from "react";
import { Book, Search, ExternalLink } from "lucide-react";

interface DocEntry {
	title: string;
	category: string;
	description: string;
	syntax?: string;
	example?: string;
	url?: string;
}

const PYTHON_DOCS: DocEntry[] = [
	// ─── Built-ins ────────────────────────────────────────────────────────────
	{
		title: "print()",
		category: "Built-ins",
		description: "Print objects to the text stream.",
		syntax: "print(*objects, sep=' ', end='\\n', file=sys.stdout, flush=False)",
		example: "print('Hello, World!')\nprint(1, 2, 3, sep=', ')",
		url: "https://docs.python.org/3/library/functions.html#print",
	},
	{
		title: "len()",
		category: "Built-ins",
		description: "Return the length (number of items) of an object.",
		syntax: "len(s)",
		example: "len([1, 2, 3])  # 3\nlen('hello')   # 5",
		url: "https://docs.python.org/3/library/functions.html#len",
	},
	{
		title: "range()",
		category: "Built-ins",
		description: "Return an immutable sequence of numbers.",
		syntax: "range(stop)\nrange(start, stop[, step])",
		example: "for i in range(5): print(i)\nlist(range(2, 10, 2))  # [2,4,6,8]",
		url: "https://docs.python.org/3/library/functions.html#func-range",
	},
	{
		title: "type()",
		category: "Built-ins",
		description: "Return the type of an object, or create a new type.",
		syntax: "type(object)\ntype(name, bases, dict)",
		example: "type(42)        # <class 'int'>\ntype('hello')   # <class 'str'>",
		url: "https://docs.python.org/3/library/functions.html#type",
	},
	{
		title: "isinstance()",
		category: "Built-ins",
		description: "Return True if the object is an instance of the class or its subclass.",
		syntax: "isinstance(object, classinfo)",
		example: "isinstance(42, int)        # True\nisinstance('hi', (str, bytes))  # True",
		url: "https://docs.python.org/3/library/functions.html#isinstance",
	},
	{
		title: "str()",
		category: "Built-ins",
		description: "Return a string version of an object.",
		syntax: "str(object='')\nstr(object=b'', encoding='utf-8', errors='strict')",
		example: "str(42)        # '42'\nstr(3.14)      # '3.14'",
		url: "https://docs.python.org/3/library/functions.html#func-str",
	},
	{
		title: "int()",
		category: "Built-ins",
		description: "Return an integer object from a number or string.",
		syntax: "int(x=0)\nint(x, base=10)",
		example: "int('42')   # 42\nint(3.9)    # 3\nint('ff', 16)  # 255",
		url: "https://docs.python.org/3/library/functions.html#int",
	},
	{
		title: "float()",
		category: "Built-ins",
		description: "Return a floating-point number from a number or string.",
		syntax: "float(x=0.0)",
		example: "float('3.14')  # 3.14\nfloat(42)      # 42.0",
		url: "https://docs.python.org/3/library/functions.html#float",
	},
	{
		title: "bool()",
		category: "Built-ins",
		description: "Return a Boolean value. Falsy: 0, '', None, [], {}, set().",
		syntax: "bool(x=False)",
		example: "bool(0)    # False\nbool([])   # False\nbool('hi') # True",
		url: "https://docs.python.org/3/library/functions.html#bool",
	},
	{
		title: "list()",
		category: "Built-ins",
		description: "Create a mutable list from an iterable.",
		syntax: "list(iterable=())",
		example: "list(range(5))       # [0,1,2,3,4]\nlist('abc')          # ['a','b','c']",
		url: "https://docs.python.org/3/library/functions.html#func-list",
	},
	{
		title: "dict()",
		category: "Built-ins",
		description: "Create a new dictionary from keyword arguments or mappings.",
		syntax: "dict(**kwargs)\ndict(mapping)\ndict(iterable)",
		example: "dict(a=1, b=2)   # {'a':1, 'b':2}\ndict([('x',10)]) # {'x':10}",
		url: "https://docs.python.org/3/library/functions.html#func-dict",
	},
	{
		title: "tuple()",
		category: "Built-ins",
		description: "Create an immutable tuple from an iterable.",
		syntax: "tuple(iterable=())",
		example: "tuple([1, 2, 3])  # (1, 2, 3)\ntuple('abc')      # ('a','b','c')",
		url: "https://docs.python.org/3/library/functions.html#func-tuple",
	},
	{
		title: "set()",
		category: "Built-ins",
		description: "Create a mutable unordered collection of unique elements.",
		syntax: "set(iterable=())",
		example: "set([1,2,2,3])  # {1,2,3}\ns = {4,5,6}",
		url: "https://docs.python.org/3/library/functions.html#func-set",
	},
	{
		title: "enumerate()",
		category: "Built-ins",
		description: "Return an enumerate object yielding (index, value) pairs.",
		syntax: "enumerate(iterable, start=0)",
		example: "for i, v in enumerate(['a','b','c']):\n    print(i, v)  # 0 a, 1 b, 2 c",
		url: "https://docs.python.org/3/library/functions.html#enumerate",
	},
	{
		title: "zip()",
		category: "Built-ins",
		description: "Aggregate elements from multiple iterables into tuples.",
		syntax: "zip(*iterables, strict=False)",
		example: "list(zip([1,2,3], ['a','b','c']))\n# [(1,'a'),(2,'b'),(3,'c')]",
		url: "https://docs.python.org/3/library/functions.html#zip",
	},
	{
		title: "map()",
		category: "Built-ins",
		description: "Apply a function to every item of an iterable.",
		syntax: "map(function, iterable, ...)",
		example: "list(map(str, [1,2,3]))  # ['1','2','3']\nlist(map(abs, [-1,-2,3]))  # [1,2,3]",
		url: "https://docs.python.org/3/library/functions.html#map",
	},
	{
		title: "filter()",
		category: "Built-ins",
		description: "Filter an iterable to items where function returns True.",
		syntax: "filter(function, iterable)",
		example: "list(filter(None, [0,1,'',2,None,3]))\n# [1, 2, 3]",
		url: "https://docs.python.org/3/library/functions.html#filter",
	},
	{
		title: "sorted()",
		category: "Built-ins",
		description: "Return a new sorted list from an iterable.",
		syntax: "sorted(iterable, *, key=None, reverse=False)",
		example: "sorted([3,1,2])              # [1,2,3]\nsorted(['b','a'], reverse=True) # ['b','a']",
		url: "https://docs.python.org/3/library/functions.html#sorted",
	},
	{
		title: "reversed()",
		category: "Built-ins",
		description: "Return a reverse iterator over a sequence.",
		syntax: "reversed(seq)",
		example: "list(reversed([1,2,3]))  # [3,2,1]",
		url: "https://docs.python.org/3/library/functions.html#reversed",
	},
	{
		title: "sum()",
		category: "Built-ins",
		description: "Sum items of an iterable from left to right.",
		syntax: "sum(iterable, /, start=0)",
		example: "sum([1,2,3])       # 6\nsum([1,2,3], 10)  # 16",
		url: "https://docs.python.org/3/library/functions.html#sum",
	},
	{
		title: "min() / max()",
		category: "Built-ins",
		description: "Return the smallest (or largest) item in an iterable or among arguments.",
		syntax: "min(iterable, *, key=None, default=...)\nmax(iterable, *, key=None, default=...)",
		example: "min([3,1,2])           # 1\nmax('apple','banana')  # 'banana'",
		url: "https://docs.python.org/3/library/functions.html#min",
	},
	{
		title: "abs()",
		category: "Built-ins",
		description: "Return the absolute value of a number.",
		syntax: "abs(x)",
		example: "abs(-5)    # 5\nabs(-3.7)  # 3.7",
		url: "https://docs.python.org/3/library/functions.html#abs",
	},
	{
		title: "round()",
		category: "Built-ins",
		description: "Round a number to a given precision.",
		syntax: "round(number, ndigits=None)",
		example: "round(3.14159, 2)  # 3.14\nround(2.5)         # 2",
		url: "https://docs.python.org/3/library/functions.html#round",
	},
	{
		title: "input()",
		category: "Built-ins",
		description: "Read a line from standard input, optionally showing a prompt.",
		syntax: "input(prompt='')",
		example: "name = input('Enter name: ')\nage = int(input('Age: '))",
		url: "https://docs.python.org/3/library/functions.html#input",
	},
	{
		title: "open()",
		category: "Built-ins",
		description: "Open a file and return a file object.",
		syntax: "open(file, mode='r', encoding=None, ...)",
		example: "with open('data.txt', 'r') as f:\n    content = f.read()",
		url: "https://docs.python.org/3/library/functions.html#open",
	},
	{
		title: "hasattr()",
		category: "Built-ins",
		description: "Return True if the object has the named attribute.",
		syntax: "hasattr(object, name)",
		example: "hasattr([], 'append')  # True\nhasattr(42, 'upper')   # False",
		url: "https://docs.python.org/3/library/functions.html#hasattr",
	},
	{
		title: "getattr()",
		category: "Built-ins",
		description: "Return the value of a named attribute of an object.",
		syntax: "getattr(object, name[, default])",
		example: "getattr(obj, 'x', 0)  # obj.x or 0 if missing",
		url: "https://docs.python.org/3/library/functions.html#getattr",
	},
	{
		title: "setattr()",
		category: "Built-ins",
		description: "Set a named attribute on an object.",
		syntax: "setattr(object, name, value)",
		example: "setattr(obj, 'x', 42)  # obj.x = 42",
		url: "https://docs.python.org/3/library/functions.html#setattr",
	},
	{
		title: "isinstance()",
		category: "Built-ins",
		description: "Check if an object is an instance of a class or tuple of classes.",
		syntax: "isinstance(object, classinfo)",
		example: "isinstance(42, int)          # True\nisinstance(42, (int, float)) # True",
		url: "https://docs.python.org/3/library/functions.html#isinstance",
	},
	{
		title: "super()",
		category: "Built-ins",
		description: "Return a proxy object that delegates method calls to a parent class.",
		syntax: "super()\nsuper(type, obj)",
		example: "class Child(Parent):\n    def __init__(self):\n        super().__init__()",
		url: "https://docs.python.org/3/library/functions.html#super",
	},
	{
		title: "property()",
		category: "Built-ins",
		description: "Return a property attribute for managed attribute access.",
		syntax: "@property\ndef name(self): ...",
		example: "class C:\n    @property\n    def x(self): return self._x\n    @x.setter\n    def x(self, v): self._x = v",
		url: "https://docs.python.org/3/library/functions.html#property",
	},
	{
		title: "staticmethod()",
		category: "Built-ins",
		description: "Transform a method into a static method (no self/cls).",
		syntax: "@staticmethod\ndef func(*args): ...",
		example: "class Math:\n    @staticmethod\n    def add(a, b):\n        return a + b",
		url: "https://docs.python.org/3/library/functions.html#staticmethod",
	},
	{
		title: "classmethod()",
		category: "Built-ins",
		description: "Transform a method into a class method (receives cls).",
		syntax: "@classmethod\ndef func(cls, *args): ...",
		example: "class Foo:\n    count = 0\n    @classmethod\n    def increment(cls): cls.count += 1",
		url: "https://docs.python.org/3/library/functions.html#classmethod",
	},

	// ─── Tkinter ──────────────────────────────────────────────────────────────
	{
		title: "tk.Tk",
		category: "Tkinter",
		description: "Create the main application window (root). Only one per app.",
		syntax: "root = tk.Tk()\nroot.title('App')\nroot.geometry('800x600')\nroot.mainloop()",
		example: "import tkinter as tk\nroot = tk.Tk()\nroot.title('My App')\nroot.mainloop()",
		url: "https://docs.python.org/3/library/tkinter.html#tkinter.Tk",
	},
	{
		title: "tk.Label",
		category: "Tkinter",
		description: "Display text or an image. Non-interactive.",
		syntax: "tk.Label(parent, text='', image=None, **options)",
		example: "label = tk.Label(root, text='Hello', font=('Arial', 14))\nlabel.pack()",
		url: "https://docs.python.org/3/library/tkinter.html#label",
	},
	{
		title: "tk.Button",
		category: "Tkinter",
		description: "A clickable button that triggers a command.",
		syntax: "tk.Button(parent, text='', command=None, **options)",
		example: "btn = tk.Button(root, text='Click me', command=on_click)\nbtn.pack()",
		url: "https://docs.python.org/3/library/tkinter.html#button",
	},
	{
		title: "tk.Entry",
		category: "Tkinter",
		description: "Single-line text input field.",
		syntax: "tk.Entry(parent, textvariable=None, **options)",
		example: "entry = tk.Entry(root)\nentry.pack()\ntext = entry.get()\nentry.insert(0, 'default')",
		url: "https://docs.python.org/3/library/tkinter.html#entry",
	},
	{
		title: "tk.Text",
		category: "Tkinter",
		description: "Multi-line text editor widget with rich editing capabilities.",
		syntax: "tk.Text(parent, width=80, height=24, **options)",
		example: "text = tk.Text(root, height=10)\ntext.pack()\ntext.insert('end', 'Hello')\ncontent = text.get('1.0', 'end')",
		url: "https://docs.python.org/3/library/tkinter.html#text",
	},
	{
		title: "tk.Frame",
		category: "Tkinter",
		description: "A container widget for grouping and organizing other widgets.",
		syntax: "tk.Frame(parent, **options)",
		example: "frame = tk.Frame(root, bg='white', relief='sunken')\nframe.pack(fill='both', expand=True)",
		url: "https://docs.python.org/3/library/tkinter.html#frame",
	},
	{
		title: "tk.LabelFrame",
		category: "Tkinter",
		description: "A Frame with a visible border and title label.",
		syntax: "tk.LabelFrame(parent, text='Title', **options)",
		example: "group = tk.LabelFrame(root, text='Settings')\ngroup.pack(padx=10, pady=5)",
		url: "https://docs.python.org/3/library/tkinter.html#labelframe",
	},
	{
		title: "tk.Listbox",
		category: "Tkinter",
		description: "Display a list of items the user can select.",
		syntax: "tk.Listbox(parent, selectmode='browse', **options)",
		example: "lb = tk.Listbox(root)\nfor item in ['a','b','c']:\n    lb.insert('end', item)\nlb.pack()",
		url: "https://docs.python.org/3/library/tkinter.html#listbox",
	},
	{
		title: "tk.Scrollbar",
		category: "Tkinter",
		description: "Attach a scrollbar to scrollable widgets.",
		syntax: "tk.Scrollbar(parent, orient='vertical', command=None)",
		example: "sb = tk.Scrollbar(root)\ntxt = tk.Text(root, yscrollcommand=sb.set)\nsb.config(command=txt.yview)",
		url: "https://docs.python.org/3/library/tkinter.html#scrollbar",
	},
	{
		title: "tk.Canvas",
		category: "Tkinter",
		description: "A drawing area for shapes, images, and custom graphics.",
		syntax: "tk.Canvas(parent, width=400, height=300, **options)",
		example: "c = tk.Canvas(root, width=300, height=200, bg='white')\nc.create_rectangle(10,10,100,100, fill='blue')\nc.pack()",
		url: "https://docs.python.org/3/library/tkinter.html#canvas",
	},
	{
		title: "tk.Checkbutton",
		category: "Tkinter",
		description: "A toggle widget for boolean on/off values.",
		syntax: "tk.Checkbutton(parent, text='', variable=None, **options)",
		example: "var = tk.BooleanVar()\ncb = tk.Checkbutton(root, text='Enable', variable=var)\ncb.pack()",
		url: "https://docs.python.org/3/library/tkinter.html#checkbutton",
	},
	{
		title: "tk.Radiobutton",
		category: "Tkinter",
		description: "A radio button for selecting one option from a group.",
		syntax: "tk.Radiobutton(parent, text='', variable=None, value=None)",
		example: "v = tk.IntVar()\nfor i, t in enumerate(['A','B','C']):\n    tk.Radiobutton(root, text=t, variable=v, value=i).pack()",
		url: "https://docs.python.org/3/library/tkinter.html#radiobutton",
	},
	{
		title: "tk.Scale",
		category: "Tkinter",
		description: "A slider widget for numeric value selection.",
		syntax: "tk.Scale(parent, from_=0, to=100, orient='horizontal')",
		example: "scale = tk.Scale(root, from_=0, to=100, orient='horizontal')\nscale.pack()\nval = scale.get()",
		url: "https://docs.python.org/3/library/tkinter.html#scale",
	},
	{
		title: "tk.Spinbox",
		category: "Tkinter",
		description: "An entry widget with up/down arrow buttons for numeric input.",
		syntax: "tk.Spinbox(parent, from_=0, to=100, **options)",
		example: "sb = tk.Spinbox(root, from_=1, to=10)\nsb.pack()\nval = sb.get()",
		url: "https://docs.python.org/3/library/tkinter.html#spinbox",
	},
	{
		title: "ttk.Combobox",
		category: "Tkinter",
		description: "A dropdown selection widget (from tkinter.ttk).",
		syntax: "ttk.Combobox(parent, values=[], state='normal')",
		example: "from tkinter import ttk\ncb = ttk.Combobox(root, values=['A','B','C'])\ncb.pack()\nprint(cb.get())",
		url: "https://docs.python.org/3/library/tkinter.ttk.html#combobox",
	},
	{
		title: "ttk.Notebook",
		category: "Tkinter",
		description: "A tabbed container widget (from tkinter.ttk).",
		syntax: "ttk.Notebook(parent)\nnb.add(frame, text='Tab')",
		example: "nb = ttk.Notebook(root)\nf1 = tk.Frame(nb)\nnb.add(f1, text='Tab 1')\nnb.pack()",
		url: "https://docs.python.org/3/library/tkinter.ttk.html#notebook",
	},
	{
		title: "ttk.Treeview",
		category: "Tkinter",
		description: "A hierarchical data display widget with columns (from tkinter.ttk).",
		syntax: "ttk.Treeview(parent, columns=(), show='headings')",
		example: "tv = ttk.Treeview(root, columns=('Name','Age'), show='headings')\ntv.heading('Name', text='Name')\ntv.insert('', 'end', values=('Alice',30))",
		url: "https://docs.python.org/3/library/tkinter.ttk.html#treeview",
	},
	{
		title: "ttk.Progressbar",
		category: "Tkinter",
		description: "Display progress of a long operation (from tkinter.ttk).",
		syntax: "ttk.Progressbar(parent, mode='determinate', maximum=100)",
		example: "pb = ttk.Progressbar(root, length=200, mode='determinate')\npb.pack()\npb['value'] = 50",
		url: "https://docs.python.org/3/library/tkinter.ttk.html#progressbar",
	},
	{
		title: "tk.StringVar",
		category: "Tkinter",
		description: "A Tkinter variable that holds a string, used to link widgets.",
		syntax: "var = tk.StringVar(value='')\nvar.get() / var.set(value)",
		example: "var = tk.StringVar(value='Hello')\nlabel = tk.Label(root, textvariable=var)\nvar.set('World')  # label auto-updates",
		url: "https://docs.python.org/3/library/tkinter.html#tkinter.StringVar",
	},
	{
		title: "tk.IntVar / tk.DoubleVar",
		category: "Tkinter",
		description: "Tkinter variables for integer and float values.",
		syntax: "v = tk.IntVar(value=0)\nv = tk.DoubleVar(value=0.0)",
		example: "count = tk.IntVar(value=0)\nbtn = tk.Button(root, textvariable=count)",
		url: "https://docs.python.org/3/library/tkinter.html#tkinter.IntVar",
	},
	{
		title: "widget.pack()",
		category: "Tkinter",
		description: "Geometry manager that packs widgets into the parent in order.",
		syntax: "widget.pack(side='top', fill=None, expand=False, padx=0, pady=0)",
		example: "btn.pack(side='left', padx=5)\nlabel.pack(fill='x', expand=True)",
		url: "https://docs.python.org/3/library/tkinter.html#packer",
	},
	{
		title: "widget.grid()",
		category: "Tkinter",
		description: "Geometry manager that places widgets in a row/column grid.",
		syntax: "widget.grid(row=0, column=0, rowspan=1, columnspan=1, sticky='', padx=0, pady=0)",
		example: "entry.grid(row=0, column=1, sticky='ew')\nroot.columnconfigure(1, weight=1)",
		url: "https://docs.python.org/3/library/tkinter.html#the-grid-geometry-manager",
	},
	{
		title: "widget.place()",
		category: "Tkinter",
		description: "Geometry manager that places widgets at exact x/y coordinates.",
		syntax: "widget.place(x=0, y=0, width=None, height=None, relx=0, rely=0)",
		example: "btn.place(x=50, y=100, width=120, height=30)",
		url: "https://docs.python.org/3/library/tkinter.html#place-geometry-manager",
	},
	{
		title: "messagebox",
		category: "Tkinter",
		description: "Show dialog boxes: info, warning, error, yes/no questions.",
		syntax: "messagebox.showinfo(title, message)\nmessagebox.askyesno(title, message)",
		example: "from tkinter import messagebox\nmessagebox.showinfo('Done', 'File saved!')\nif messagebox.askyesno('Quit?', 'Exit app?'):\n    root.destroy()",
		url: "https://docs.python.org/3/library/tkinter.messagebox.html",
	},
	{
		title: "filedialog",
		category: "Tkinter",
		description: "Open native file chooser dialogs.",
		syntax: "filedialog.askopenfilename(**options)\nfiledialog.asksaveasfilename(**options)",
		example: "from tkinter import filedialog\npath = filedialog.askopenfilename(\n    filetypes=[('Text', '*.txt')])\n",
		url: "https://docs.python.org/3/library/tkinter.filedialog.html",
	},
	{
		title: "widget.after()",
		category: "Tkinter",
		description: "Schedule a function call after a delay (non-blocking timer).",
		syntax: "widget.after(ms, func, *args)",
		example: "def tick():\n    label['text'] = str(time.time())\n    root.after(1000, tick)\nroot.after(1000, tick)",
		url: "https://docs.python.org/3/library/tkinter.html#tkinter.Misc.after",
	},
	{
		title: "widget.bind()",
		category: "Tkinter",
		description: "Bind an event handler to a widget event.",
		syntax: "widget.bind(event, callback)",
		example: "entry.bind('<Return>', on_enter)\ncanvas.bind('<Button-1>', on_click)\nroot.bind('<Control-s>', save)",
		url: "https://docs.python.org/3/library/tkinter.html#tkinter.Misc.bind",
	},

	// ─── CustomTkinter ────────────────────────────────────────────────────────
	{
		title: "CTk",
		category: "CustomTkinter",
		description: "Main window class — a modern styled replacement for tk.Tk.",
		syntax: "app = ctk.CTk()\napp.geometry('800x600')\napp.mainloop()",
		example: "import customtkinter as ctk\nctk.set_appearance_mode('dark')\napp = ctk.CTk()\napp.title('My App')\napp.mainloop()",
		url: "https://customtkinter.tomschimansky.com/documentation/",
	},
	{
		title: "CTkButton",
		category: "CustomTkinter",
		description: "Modern styled button with rounded corners and hover effects.",
		syntax: "ctk.CTkButton(parent, text='', command=None, **options)",
		example: "btn = ctk.CTkButton(app, text='Click', command=on_click,\n    corner_radius=8, fg_color='#3B82F6')\nbtn.pack(pady=10)",
		url: "https://customtkinter.tomschimansky.com/documentation/widgets/button",
	},
	{
		title: "CTkEntry",
		category: "CustomTkinter",
		description: "Modern single-line text input with placeholder support.",
		syntax: "ctk.CTkEntry(parent, placeholder_text='', **options)",
		example: "entry = ctk.CTkEntry(app, placeholder_text='Enter text...')\nentry.pack()\nvalue = entry.get()",
		url: "https://customtkinter.tomschimansky.com/documentation/widgets/entry",
	},
	{
		title: "CTkLabel",
		category: "CustomTkinter",
		description: "Modern styled label for text and images.",
		syntax: "ctk.CTkLabel(parent, text='', font=None, **options)",
		example: "label = ctk.CTkLabel(app, text='Hello',\n    font=ctk.CTkFont(size=20, weight='bold'))\nlabel.pack()",
		url: "https://customtkinter.tomschimansky.com/documentation/widgets/label",
	},
	{
		title: "CTkFrame",
		category: "CustomTkinter",
		description: "Modern styled container with rounded corners.",
		syntax: "ctk.CTkFrame(parent, corner_radius=10, **options)",
		example: "frame = ctk.CTkFrame(app, corner_radius=10)\nframe.pack(fill='both', expand=True, padx=10)",
		url: "https://customtkinter.tomschimansky.com/documentation/widgets/frame",
	},
	{
		title: "CTkScrollableFrame",
		category: "CustomTkinter",
		description: "A frame with built-in scrollbar for long content.",
		syntax: "ctk.CTkScrollableFrame(parent, **options)",
		example: "sf = ctk.CTkScrollableFrame(app, width=300, height=400)\nsf.pack(fill='both', expand=True)",
		url: "https://customtkinter.tomschimansky.com/documentation/widgets/scrollableframe",
	},
	{
		title: "CTkTabview",
		category: "CustomTkinter",
		description: "Modern tabbed view for organizing content.",
		syntax: "ctk.CTkTabview(parent, **options)\ntabs.add('Tab Name')",
		example: "tabs = ctk.CTkTabview(app)\ntabs.pack(fill='both', expand=True)\ntabs.add('Home')\ntabs.add('Settings')",
		url: "https://customtkinter.tomschimansky.com/documentation/widgets/tabview",
	},
	{
		title: "CTkComboBox",
		category: "CustomTkinter",
		description: "Modern styled dropdown/combobox widget.",
		syntax: "ctk.CTkComboBox(parent, values=[], command=None)",
		example: "cb = ctk.CTkComboBox(app, values=['Option A','Option B'])\ncb.pack()\nprint(cb.get())",
		url: "https://customtkinter.tomschimansky.com/documentation/widgets/combobox",
	},
	{
		title: "CTkSwitch",
		category: "CustomTkinter",
		description: "Modern toggle switch for boolean settings.",
		syntax: "ctk.CTkSwitch(parent, text='', variable=None, command=None)",
		example: "switch = ctk.CTkSwitch(app, text='Dark Mode')\nswitch.pack()\nprint(switch.get())  # 1 or 0",
		url: "https://customtkinter.tomschimansky.com/documentation/widgets/switch",
	},
	{
		title: "CTkSlider",
		category: "CustomTkinter",
		description: "Modern styled slider for numeric range selection.",
		syntax: "ctk.CTkSlider(parent, from_=0, to=1, command=None)",
		example: "slider = ctk.CTkSlider(app, from_=0, to=100)\nslider.pack()\nslider.set(50)",
		url: "https://customtkinter.tomschimansky.com/documentation/widgets/slider",
	},
	{
		title: "CTkProgressBar",
		category: "CustomTkinter",
		description: "Modern styled progress bar.",
		syntax: "ctk.CTkProgressBar(parent, mode='determinate', **options)",
		example: "pb = ctk.CTkProgressBar(app)\npb.pack()\npb.set(0.5)  # 50%",
		url: "https://customtkinter.tomschimansky.com/documentation/widgets/progressbar",
	},
	{
		title: "set_appearance_mode()",
		category: "CustomTkinter",
		description: "Set the global appearance: 'Light', 'Dark', or 'System'.",
		syntax: "ctk.set_appearance_mode(mode)",
		example: "ctk.set_appearance_mode('dark')\nctk.set_default_color_theme('blue')",
		url: "https://customtkinter.tomschimansky.com/documentation/",
	},

	// ─── PyQt5 ────────────────────────────────────────────────────────────────
	{
		title: "QApplication",
		category: "PyQt5",
		description: "Manages the Qt event loop. Must be created before any widgets.",
		syntax: "app = QApplication(sys.argv)\nsys.exit(app.exec_())",
		example: "from PyQt5.QtWidgets import QApplication\nimport sys\napp = QApplication(sys.argv)\n# ... create window ...\nsys.exit(app.exec_())",
		url: "https://doc.qt.io/qt-5/qapplication.html",
	},
	{
		title: "QMainWindow",
		category: "PyQt5",
		description: "Main application window with support for menus, toolbars, and status bar.",
		syntax: "class MyWindow(QMainWindow):\n    def __init__(self): super().__init__()",
		example: "class App(QMainWindow):\n    def __init__(self):\n        super().__init__()\n        self.setWindowTitle('App')\n        self.resize(800, 600)",
		url: "https://doc.qt.io/qt-5/qmainwindow.html",
	},
	{
		title: "QWidget",
		category: "PyQt5",
		description: "Base class for all user interface objects.",
		syntax: "class MyWidget(QWidget):\n    def __init__(self): super().__init__()",
		example: "widget = QWidget()\nwidget.setWindowTitle('Widget')\nwidget.show()",
		url: "https://doc.qt.io/qt-5/qwidget.html",
	},
	{
		title: "QPushButton",
		category: "PyQt5",
		description: "A clickable command button.",
		syntax: "QPushButton(text='', parent=None)",
		example: "btn = QPushButton('Click me')\nbtn.clicked.connect(on_click)\nbtn.setEnabled(True)",
		url: "https://doc.qt.io/qt-5/qpushbutton.html",
	},
	{
		title: "QLabel",
		category: "PyQt5",
		description: "Display text or an image. Supports rich HTML text.",
		syntax: "QLabel(text='', parent=None)",
		example: "label = QLabel('<b>Hello</b>')\nlabel.setAlignment(Qt.AlignCenter)",
		url: "https://doc.qt.io/qt-5/qlabel.html",
	},
	{
		title: "QLineEdit",
		category: "PyQt5",
		description: "Single-line text input field.",
		syntax: "QLineEdit(text='', parent=None)",
		example: "edit = QLineEdit()\nedit.setPlaceholderText('Enter name...')\nedit.returnPressed.connect(on_enter)\ntext = edit.text()",
		url: "https://doc.qt.io/qt-5/qlineedit.html",
	},
	{
		title: "QTextEdit",
		category: "PyQt5",
		description: "Multi-line rich text editor.",
		syntax: "QTextEdit(parent=None)",
		example: "te = QTextEdit()\nte.setPlainText('Hello')\ncontent = te.toPlainText()",
		url: "https://doc.qt.io/qt-5/qtextedit.html",
	},
	{
		title: "QComboBox",
		category: "PyQt5",
		description: "Dropdown list for selecting from a set of options.",
		syntax: "QComboBox(parent=None)",
		example: "cb = QComboBox()\ncb.addItems(['Option A', 'Option B', 'Option C'])\ncb.currentTextChanged.connect(on_change)",
		url: "https://doc.qt.io/qt-5/qcombobox.html",
	},
	{
		title: "QCheckBox",
		category: "PyQt5",
		description: "A checkbox with optional label.",
		syntax: "QCheckBox(text='', parent=None)",
		example: "cb = QCheckBox('Enable feature')\ncb.setChecked(True)\ncb.stateChanged.connect(on_toggle)",
		url: "https://doc.qt.io/qt-5/qcheckbox.html",
	},
	{
		title: "QSlider",
		category: "PyQt5",
		description: "A slider for selecting a numeric value.",
		syntax: "QSlider(orientation, parent=None)",
		example: "slider = QSlider(Qt.Horizontal)\nslider.setRange(0, 100)\nslider.setValue(50)\nslider.valueChanged.connect(on_change)",
		url: "https://doc.qt.io/qt-5/qslider.html",
	},
	{
		title: "QVBoxLayout / QHBoxLayout",
		category: "PyQt5",
		description: "Arrange widgets vertically or horizontally.",
		syntax: "layout = QVBoxLayout()\nlayout.addWidget(widget)",
		example: "layout = QVBoxLayout()\nlayout.addWidget(label)\nlayout.addWidget(button)\nwidget.setLayout(layout)",
		url: "https://doc.qt.io/qt-5/qvboxlayout.html",
	},
	{
		title: "QGridLayout",
		category: "PyQt5",
		description: "Arrange widgets in a grid of rows and columns.",
		syntax: "layout = QGridLayout()\nlayout.addWidget(widget, row, col, rowspan, colspan)",
		example: "grid = QGridLayout()\ngrid.addWidget(label, 0, 0)\ngrid.addWidget(edit, 0, 1)\nwidget.setLayout(grid)",
		url: "https://doc.qt.io/qt-5/qgridlayout.html",
	},
	{
		title: "QMessageBox",
		category: "PyQt5",
		description: "Show modal dialog boxes with messages and buttons.",
		syntax: "QMessageBox.information(parent, title, message)\nQMessageBox.question(parent, title, message)",
		example: "from PyQt5.QtWidgets import QMessageBox\nQMessageBox.information(self, 'Done', 'Saved!')\nret = QMessageBox.question(self, 'Quit?', 'Exit?')",
		url: "https://doc.qt.io/qt-5/qmessagebox.html",
	},
	{
		title: "QFileDialog",
		category: "PyQt5",
		description: "Native file chooser dialogs for open and save operations.",
		syntax: "QFileDialog.getOpenFileName(parent, title, dir, filter)",
		example: "fname, _ = QFileDialog.getOpenFileName(self, 'Open',\n    '', 'Text (*.txt);;All (*)')",
		url: "https://doc.qt.io/qt-5/qfiledialog.html",
	},
	{
		title: "QTableWidget",
		category: "PyQt5",
		description: "Display tabular data with rows and columns.",
		syntax: "QTableWidget(rows, cols, parent=None)",
		example: "table = QTableWidget(5, 3)\ntable.setHorizontalHeaderLabels(['A','B','C'])\ntable.setItem(0, 0, QTableWidgetItem('data'))",
		url: "https://doc.qt.io/qt-5/qtablewidget.html",
	},
	{
		title: "QTabWidget",
		category: "PyQt5",
		description: "Container with multiple tabs for organizing content.",
		syntax: "tabs = QTabWidget()\ntabs.addTab(widget, 'Tab Name')",
		example: "tabs = QTabWidget()\ntabs.addTab(QWidget(), 'Home')\ntabs.addTab(QWidget(), 'Settings')",
		url: "https://doc.qt.io/qt-5/qtabwidget.html",
	},
	{
		title: "pyqtSignal",
		category: "PyQt5",
		description: "Define custom signals for inter-object communication.",
		syntax: "signal = pyqtSignal(type, ...)\nsignal.emit(value)",
		example: "from PyQt5.QtCore import pyqtSignal, QObject\nclass Worker(QObject):\n    result = pyqtSignal(str)\n    def run(self): self.result.emit('done')",
		url: "https://doc.qt.io/qt-5/signalsandslots.html",
	},
	{
		title: "QThread",
		category: "PyQt5",
		description: "Run code in a background thread without blocking the UI.",
		syntax: "class Worker(QThread):\n    def run(self): ...",
		example: "class Worker(QThread):\n    done = pyqtSignal(str)\n    def run(self):\n        # long task\n        self.done.emit('result')",
		url: "https://doc.qt.io/qt-5/qthread.html",
	},

	// ─── wxPython ─────────────────────────────────────────────────────────────
	{
		title: "wx.App",
		category: "wxPython",
		description: "Main application object. Must be created before any windows.",
		syntax: "app = wx.App()\napp.MainLoop()",
		example: "import wx\napp = wx.App()\nframe = wx.Frame(None, title='App')\nframe.Show()\napp.MainLoop()",
		url: "https://docs.wxpython.org/wx.App.html",
	},
	{
		title: "wx.Frame",
		category: "wxPython",
		description: "Top-level window with title bar, borders, and optional menu bar.",
		syntax: "wx.Frame(parent, id=-1, title='', pos=wx.DefaultPosition, size=wx.DefaultSize)",
		example: "frame = wx.Frame(None, title='My App', size=(800, 600))\nframe.Centre()\nframe.Show()",
		url: "https://docs.wxpython.org/wx.Frame.html",
	},
	{
		title: "wx.Panel",
		category: "wxPython",
		description: "Container widget. Use as parent for other widgets inside a Frame.",
		syntax: "wx.Panel(parent, id=-1, **options)",
		example: "panel = wx.Panel(frame)\nbtn = wx.Button(panel, label='Click')",
		url: "https://docs.wxpython.org/wx.Panel.html",
	},
	{
		title: "wx.Button",
		category: "wxPython",
		description: "A clickable button that fires an EVT_BUTTON event.",
		syntax: "wx.Button(parent, label='', **options)",
		example: "btn = wx.Button(panel, label='OK')\nbtn.Bind(wx.EVT_BUTTON, on_click)",
		url: "https://docs.wxpython.org/wx.Button.html",
	},
	{
		title: "wx.StaticText",
		category: "wxPython",
		description: "Display static (non-editable) text.",
		syntax: "wx.StaticText(parent, label='', **options)",
		example: "lbl = wx.StaticText(panel, label='Name:')\nlbl.SetFont(wx.Font(12, wx.DEFAULT, wx.NORMAL, wx.BOLD))",
		url: "https://docs.wxpython.org/wx.StaticText.html",
	},
	{
		title: "wx.TextCtrl",
		category: "wxPython",
		description: "Single or multi-line text input control.",
		syntax: "wx.TextCtrl(parent, value='', style=0)",
		example: "entry = wx.TextCtrl(panel)\nmulti = wx.TextCtrl(panel, style=wx.TE_MULTILINE)\ntext = entry.GetValue()",
		url: "https://docs.wxpython.org/wx.TextCtrl.html",
	},
	{
		title: "wx.ComboBox",
		category: "wxPython",
		description: "Dropdown list combined with a text entry.",
		syntax: "wx.ComboBox(parent, value='', choices=[])",
		example: "cb = wx.ComboBox(panel, choices=['A','B','C'])\ncb.SetValue('A')\nsel = cb.GetValue()",
		url: "https://docs.wxpython.org/wx.ComboBox.html",
	},
	{
		title: "wx.ListCtrl",
		category: "wxPython",
		description: "Display items in list, report, icon, or small-icon view.",
		syntax: "wx.ListCtrl(parent, style=wx.LC_REPORT)",
		example: "lc = wx.ListCtrl(panel, style=wx.LC_REPORT)\nlc.InsertColumn(0, 'Name')\nlc.InsertItem(0, 'Alice')",
		url: "https://docs.wxpython.org/wx.ListCtrl.html",
	},
	{
		title: "wx.BoxSizer",
		category: "wxPython",
		description: "Layout manager that arranges widgets horizontally or vertically.",
		syntax: "sizer = wx.BoxSizer(wx.VERTICAL)\nsizer.Add(widget, proportion, flag)",
		example: "sizer = wx.BoxSizer(wx.VERTICAL)\nsizer.Add(lbl, 0, wx.ALL, 5)\nsizer.Add(btn, 0, wx.EXPAND | wx.ALL, 5)\npanel.SetSizer(sizer)",
		url: "https://docs.wxpython.org/wx.BoxSizer.html",
	},
	{
		title: "wx.GridSizer",
		category: "wxPython",
		description: "Arrange widgets in a uniform grid.",
		syntax: "wx.GridSizer(rows, cols, vgap, hgap)",
		example: "grid = wx.GridSizer(3, 3, 5, 5)\nfor i in range(9):\n    grid.Add(wx.Button(panel, label=str(i)))",
		url: "https://docs.wxpython.org/wx.GridSizer.html",
	},
	{
		title: "wx.MessageBox",
		category: "wxPython",
		description: "Show a simple message dialog.",
		syntax: "wx.MessageBox(message, caption='', style=wx.OK)",
		example: "wx.MessageBox('File saved!', 'Info', wx.OK | wx.ICON_INFORMATION)",
		url: "https://docs.wxpython.org/wx.functions.html#wx.MessageBox",
	},
	{
		title: "wx.FileDialog",
		category: "wxPython",
		description: "Native file open/save dialog.",
		syntax: "wx.FileDialog(parent, message='', wildcard='*.*', style=wx.FD_OPEN)",
		example: "dlg = wx.FileDialog(self, 'Open', wildcard='*.txt',\n    style=wx.FD_OPEN)\nif dlg.ShowModal() == wx.ID_OK:\n    path = dlg.GetPath()",
		url: "https://docs.wxpython.org/wx.FileDialog.html",
	},

	// ─── Kivy ─────────────────────────────────────────────────────────────────
	{
		title: "App",
		category: "Kivy",
		description: "Base class for every Kivy application.",
		syntax: "class MyApp(App):\n    def build(self): return Widget()\nMyApp().run()",
		example: "from kivy.app import App\nfrom kivy.uix.label import Label\n\nclass HelloApp(App):\n    def build(self):\n        return Label(text='Hello')\n\nHelloApp().run()",
		url: "https://kivy.org/doc/stable/api-kivy.app.html",
	},
	{
		title: "BoxLayout",
		category: "Kivy",
		description: "Arrange children in a row (horizontal) or column (vertical).",
		syntax: "BoxLayout(orientation='horizontal', spacing=0, padding=0)",
		example: "from kivy.uix.boxlayout import BoxLayout\nlayout = BoxLayout(orientation='vertical', spacing=5)\nlayout.add_widget(Button(text='OK'))",
		url: "https://kivy.org/doc/stable/api-kivy.uix.boxlayout.html",
	},
	{
		title: "GridLayout",
		category: "Kivy",
		description: "Arrange children in a grid with specified columns or rows.",
		syntax: "GridLayout(cols=2, spacing=5, padding=10)",
		example: "from kivy.uix.gridlayout import GridLayout\ngrid = GridLayout(cols=2)\nfor i in range(6):\n    grid.add_widget(Button(text=str(i)))",
		url: "https://kivy.org/doc/stable/api-kivy.uix.gridlayout.html",
	},
	{
		title: "Button",
		category: "Kivy",
		description: "A button that fires on_press and on_release events.",
		syntax: "Button(text='', on_press=None, **options)",
		example: "from kivy.uix.button import Button\nbtn = Button(text='Click me')\nbtn.bind(on_press=lambda x: print('pressed'))",
		url: "https://kivy.org/doc/stable/api-kivy.uix.button.html",
	},
	{
		title: "Label",
		category: "Kivy",
		description: "Display text with optional markup support.",
		syntax: "Label(text='', font_size='14sp', markup=False)",
		example: "from kivy.uix.label import Label\nlbl = Label(text='[b]Hello[/b]', markup=True)\nlbl.font_size = '18sp'",
		url: "https://kivy.org/doc/stable/api-kivy.uix.label.html",
	},
	{
		title: "TextInput",
		category: "Kivy",
		description: "Text input with optional multiline support.",
		syntax: "TextInput(text='', multiline=True, hint_text='')",
		example: "from kivy.uix.textinput import TextInput\nti = TextInput(hint_text='Enter text...', multiline=False)\nprint(ti.text)",
		url: "https://kivy.org/doc/stable/api-kivy.uix.textinput.html",
	},
	{
		title: "ScrollView",
		category: "Kivy",
		description: "Scrollable container for content larger than the viewport.",
		syntax: "ScrollView(do_scroll_x=False, do_scroll_y=True)",
		example: "from kivy.uix.scrollview import ScrollView\nsv = ScrollView()\nlayout = GridLayout(cols=1, size_hint_y=None)\nsv.add_widget(layout)",
		url: "https://kivy.org/doc/stable/api-kivy.uix.scrollview.html",
	},
	{
		title: "Clock.schedule_interval()",
		category: "Kivy",
		description: "Call a function repeatedly at a specified interval.",
		syntax: "Clock.schedule_interval(callback, interval_seconds)",
		example: "from kivy.clock import Clock\ndef update(dt):\n    label.text = str(time.time())\nClock.schedule_interval(update, 1.0)",
		url: "https://kivy.org/doc/stable/api-kivy.clock.html",
	},
	{
		title: "StringProperty / NumericProperty",
		category: "Kivy",
		description: "Kivy observable properties for reactive data binding.",
		syntax: "from kivy.properties import StringProperty, NumericProperty",
		example: "from kivy.uix.widget import Widget\nfrom kivy.properties import StringProperty\n\nclass MyWidget(Widget):\n    name = StringProperty('default')",
		url: "https://kivy.org/doc/stable/api-kivy.properties.html",
	},

	// ─── Toga ─────────────────────────────────────────────────────────────────
	{
		title: "toga.App",
		category: "Toga",
		description: "Main application class for Toga cross-platform GUI apps.",
		syntax: "app = toga.App(name, app_id, startup=build)\napp.main_loop()",
		example: "import toga\n\ndef build(app):\n    box = toga.Box()\n    return toga.MainWindow(title='App', content=box)\n\napp = toga.App('My App', 'com.example.app', startup=build)\napp.main_loop()",
		url: "https://toga.readthedocs.io/en/stable/reference/api/app.html",
	},
	{
		title: "toga.Box",
		category: "Toga",
		description: "A layout container. Arrange children using style properties.",
		syntax: "toga.Box(style=Pack(direction=COLUMN))",
		example: "from toga.style import Pack\nfrom toga.style.pack import COLUMN\nbox = toga.Box(style=Pack(direction=COLUMN, padding=10))",
		url: "https://toga.readthedocs.io/en/stable/reference/api/widgets/box.html",
	},
	{
		title: "toga.Button",
		category: "Toga",
		description: "A clickable button that fires an on_press handler.",
		syntax: "toga.Button(text, on_press=None, style=None)",
		example: "btn = toga.Button('Click me', on_press=on_click,\n    style=Pack(padding=5))",
		url: "https://toga.readthedocs.io/en/stable/reference/api/widgets/button.html",
	},
	{
		title: "toga.Label",
		category: "Toga",
		description: "Display a text label.",
		syntax: "toga.Label(text, style=None)",
		example: "lbl = toga.Label('Hello, World!',\n    style=Pack(font_size=18, padding_bottom=10))",
		url: "https://toga.readthedocs.io/en/stable/reference/api/widgets/label.html",
	},
	{
		title: "toga.TextInput",
		category: "Toga",
		description: "Single-line text entry field.",
		syntax: "toga.TextInput(placeholder='', value='', on_change=None)",
		example: "entry = toga.TextInput(placeholder='Enter name...')\nprint(entry.value)",
		url: "https://toga.readthedocs.io/en/stable/reference/api/widgets/textinput.html",
	},
	{
		title: "toga.MultilineTextInput",
		category: "Toga",
		description: "Multi-line text input area.",
		syntax: "toga.MultilineTextInput(value='', placeholder='', readonly=False)",
		example: "mti = toga.MultilineTextInput(placeholder='Enter notes...')\nprint(mti.value)",
		url: "https://toga.readthedocs.io/en/stable/reference/api/widgets/multilinetextinput.html",
	},
	{
		title: "toga.Selection",
		category: "Toga",
		description: "Dropdown widget for selecting from a list of options.",
		syntax: "toga.Selection(items=[], on_change=None)",
		example: "sel = toga.Selection(items=['Option A','Option B'])\nprint(sel.value)",
		url: "https://toga.readthedocs.io/en/stable/reference/api/widgets/selection.html",
	},

	// ─── os / pathlib ─────────────────────────────────────────────────────────
	{
		title: "os.path",
		category: "Standard Library",
		description: "Common pathname manipulations.",
		syntax: "os.path.join(path, *paths)\nos.path.exists(path)\nos.path.dirname(path)",
		example: "import os\nfull = os.path.join('data', 'file.txt')\nexists = os.path.exists(full)\nname = os.path.basename(full)",
		url: "https://docs.python.org/3/library/os.path.html",
	},
	{
		title: "os.listdir() / os.walk()",
		category: "Standard Library",
		description: "List directory contents or recursively walk a directory tree.",
		syntax: "os.listdir(path='.')\nos.walk(top, topdown=True)",
		example: "files = os.listdir('.')\nfor root, dirs, files in os.walk('src'):\n    for f in files: print(os.path.join(root, f))",
		url: "https://docs.python.org/3/library/os.html#os.listdir",
	},
	{
		title: "pathlib.Path",
		category: "Standard Library",
		description: "Object-oriented filesystem path operations.",
		syntax: "from pathlib import Path\np = Path('dir/file.txt')",
		example: "from pathlib import Path\np = Path('data.txt')\np.write_text('hello')\nprint(p.read_text())\nfor f in Path('.').glob('*.py'): print(f)",
		url: "https://docs.python.org/3/library/pathlib.html",
	},
	{
		title: "json.load() / json.dump()",
		category: "Standard Library",
		description: "Read and write JSON data from files or strings.",
		syntax: "json.load(fp)\njson.dump(obj, fp, indent=None)\njson.loads(s)\njson.dumps(obj)",
		example: "import json\nwith open('data.json') as f:\n    data = json.load(f)\nwith open('out.json', 'w') as f:\n    json.dump(data, f, indent=2)",
		url: "https://docs.python.org/3/library/json.html",
	},
	{
		title: "re — Regular Expressions",
		category: "Standard Library",
		description: "Pattern matching and text manipulation with regular expressions.",
		syntax: "re.match(pattern, string)\nre.search(pattern, string)\nre.findall(pattern, string)\nre.sub(pattern, repl, string)",
		example: "import re\nm = re.search(r'\\d+', 'abc 123 def')\nprint(m.group())  # '123'\nresult = re.sub(r'\\s+', '-', 'a b c')  # 'a-b-c'",
		url: "https://docs.python.org/3/library/re.html",
	},
	{
		title: "datetime",
		category: "Standard Library",
		description: "Work with dates, times, and time differences.",
		syntax: "from datetime import datetime, date, timedelta",
		example: "from datetime import datetime, timedelta\nnow = datetime.now()\nformatted = now.strftime('%Y-%m-%d %H:%M')\ntomorrow = now + timedelta(days=1)",
		url: "https://docs.python.org/3/library/datetime.html",
	},
	{
		title: "threading.Thread",
		category: "Standard Library",
		description: "Run code concurrently in background threads.",
		syntax: "threading.Thread(target=func, args=(), daemon=False)",
		example: "import threading\ndef worker():\n    print('Background task')\nt = threading.Thread(target=worker, daemon=True)\nt.start()\nt.join()",
		url: "https://docs.python.org/3/library/threading.html",
	},
	{
		title: "collections.defaultdict",
		category: "Standard Library",
		description: "A dict that returns a default value for missing keys.",
		syntax: "collections.defaultdict(default_factory)",
		example: "from collections import defaultdict\nd = defaultdict(list)\nd['key'].append('value')\nd['other'].append(42)",
		url: "https://docs.python.org/3/library/collections.html#collections.defaultdict",
	},
	{
		title: "collections.Counter",
		category: "Standard Library",
		description: "Count occurrences of elements in an iterable.",
		syntax: "collections.Counter(iterable)",
		example: "from collections import Counter\nwords = ['a','b','a','c','a','b']\nc = Counter(words)\nprint(c.most_common(2))  # [('a',3),('b',2)]",
		url: "https://docs.python.org/3/library/collections.html#collections.Counter",
	},
	{
		title: "itertools",
		category: "Standard Library",
		description: "Efficient iterators for looping, chaining, grouping, and more.",
		syntax: "itertools.chain(*iterables)\nitertools.product(*iterables)\nitertools.groupby(iterable, key)",
		example: "import itertools\nfor pair in itertools.product([1,2], ['a','b']):\n    print(pair)  # (1,'a'),(1,'b'),(2,'a'),(2,'b')",
		url: "https://docs.python.org/3/library/itertools.html",
	},
	{
		title: "functools.lru_cache",
		category: "Standard Library",
		description: "Memoize (cache) function results for repeated calls.",
		syntax: "@functools.lru_cache(maxsize=128)\ndef func(*args): ...",
		example: "from functools import lru_cache\n@lru_cache(maxsize=None)\ndef fib(n):\n    if n < 2: return n\n    return fib(n-1) + fib(n-2)",
		url: "https://docs.python.org/3/library/functools.html#functools.lru_cache",
	},
	{
		title: "dataclasses.dataclass",
		category: "Standard Library",
		description: "Auto-generate __init__, __repr__, __eq__ for data-holding classes.",
		syntax: "@dataclass\nclass MyData:\n    field: type = default",
		example: "from dataclasses import dataclass, field\n@dataclass\nclass Point:\n    x: float\n    y: float = 0.0\np = Point(1.5)\nprint(p)  # Point(x=1.5, y=0.0)",
		url: "https://docs.python.org/3/library/dataclasses.html",
	},
	{
		title: "enum.Enum",
		category: "Standard Library",
		description: "Create symbolic names (enumerations) for a set of values.",
		syntax: "class Color(Enum):\n    RED = 1\n    GREEN = 2",
		example: "from enum import Enum, auto\nclass Status(Enum):\n    PENDING = auto()\n    DONE = auto()\n    ERROR = auto()\nprint(Status.DONE.name)  # 'DONE'",
		url: "https://docs.python.org/3/library/enum.html",
	},
	{
		title: "logging",
		category: "Standard Library",
		description: "Flexible logging with levels: DEBUG, INFO, WARNING, ERROR, CRITICAL.",
		syntax: "logging.basicConfig(level=logging.INFO)\nlogging.info('message')",
		example: "import logging\nlogging.basicConfig(\n    level=logging.DEBUG,\n    format='%(asctime)s %(levelname)s %(message)s')\nlogging.info('App started')\nlogging.error('Something failed')",
		url: "https://docs.python.org/3/library/logging.html",
	},
	{
		title: "subprocess.run()",
		category: "Standard Library",
		description: "Run an external command and capture its output.",
		syntax: "subprocess.run(args, capture_output=False, text=False, check=False)",
		example: "import subprocess\nresult = subprocess.run(['ls', '-la'],\n    capture_output=True, text=True)\nprint(result.stdout)",
		url: "https://docs.python.org/3/library/subprocess.html#subprocess.run",
	},
	{
		title: "argparse.ArgumentParser",
		category: "Standard Library",
		description: "Parse command-line arguments with automatic help generation.",
		syntax: "parser = argparse.ArgumentParser(description='')\nparser.add_argument('name', type=str)\nargs = parser.parse_args()",
		example: "import argparse\nparser = argparse.ArgumentParser()\nparser.add_argument('--count', type=int, default=1)\nargs = parser.parse_args()\nprint(args.count)",
		url: "https://docs.python.org/3/library/argparse.html",
	},
	{
		title: "math",
		category: "Standard Library",
		description: "Mathematical functions: sqrt, floor, ceil, sin, cos, pi, e, etc.",
		syntax: "import math\nmath.sqrt(x)\nmath.floor(x)\nmath.ceil(x)",
		example: "import math\nprint(math.pi)           # 3.14159...\nprint(math.sqrt(16))     # 4.0\nprint(math.factorial(5)) # 120",
		url: "https://docs.python.org/3/library/math.html",
	},
	{
		title: "random",
		category: "Standard Library",
		description: "Generate pseudo-random numbers and make random selections.",
		syntax: "random.randint(a, b)\nrandom.choice(seq)\nrandom.shuffle(x)\nrandom.random()",
		example: "import random\nprint(random.randint(1, 10))\nprint(random.choice(['a','b','c']))\nrandom.shuffle(my_list)",
		url: "https://docs.python.org/3/library/random.html",
	},
	{
		title: "typing",
		category: "Standard Library",
		description: "Type hints for function signatures and variables.",
		syntax: "from typing import List, Dict, Optional, Tuple, Union, Any, Callable",
		example: "from typing import Optional, List\ndef greet(name: str) -> Optional[str]:\n    if not name: return None\n    return f'Hello, {name}'\ndef process(items: List[int]) -> int:\n    return sum(items)",
		url: "https://docs.python.org/3/library/typing.html",
	},
	{
		title: "contextlib.contextmanager",
		category: "Standard Library",
		description: "Create context managers using generator functions.",
		syntax: "@contextmanager\ndef managed(): yield",
		example: "from contextlib import contextmanager\n@contextmanager\ndef timer():\n    import time; start = time.time()\n    yield\n    print(f'Elapsed: {time.time()-start:.2f}s')\nwith timer(): expensive_call()",
		url: "https://docs.python.org/3/library/contextlib.html",
	},
	{
		title: "csv",
		category: "Standard Library",
		description: "Read and write CSV (comma-separated values) files.",
		syntax: "csv.reader(f)\ncsv.writer(f)\ncsv.DictReader(f)\ncsv.DictWriter(f, fieldnames)",
		example: "import csv\nwith open('data.csv') as f:\n    reader = csv.DictReader(f)\n    for row in reader:\n        print(row['name'], row['age'])",
		url: "https://docs.python.org/3/library/csv.html",
	},
	{
		title: "hashlib",
		category: "Standard Library",
		description: "Cryptographic hash functions: md5, sha1, sha256, sha512, etc.",
		syntax: "hashlib.sha256(data).hexdigest()",
		example: "import hashlib\nh = hashlib.sha256(b'hello world')\nprint(h.hexdigest())\n# or from string:\nhashlib.sha256('text'.encode()).hexdigest()",
		url: "https://docs.python.org/3/library/hashlib.html",
	},
];

export function DocumentationPanel() {
	const [searchQuery, setSearchQuery] = useState("");
	const [selectedDoc, setSelectedDoc] = useState<DocEntry | null>(null);

	const filteredDocs = useMemo(() => {
		if (!searchQuery.trim()) return PYTHON_DOCS;

		const query = searchQuery.toLowerCase();
		return PYTHON_DOCS.filter(doc =>
			doc.title.toLowerCase().includes(query) ||
			doc.category.toLowerCase().includes(query) ||
			doc.description.toLowerCase().includes(query)
		);
	}, [searchQuery]);

	const groupedDocs = useMemo(() => {
		const groups: Record<string, DocEntry[]> = {};
		filteredDocs.forEach(doc => {
			if (!groups[doc.category]) {
				groups[doc.category] = [];
			}
			groups[doc.category].push(doc);
		});
		return groups;
	}, [filteredDocs]);

	return (
		<div className="flex flex-col h-full bg-background">
			{/* Search */}
			<div className="p-2 border-b border-border shrink-0">
				<div className="relative">
					<Search className="absolute left-2 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-foreground-muted" />
					<input
						type="text"
						value={searchQuery}
						onChange={(e) => setSearchQuery(e.target.value)}
						placeholder="Search documentation..."
						className="w-full pl-7 pr-2 py-1.5 bg-surface border border-border rounded text-xs text-foreground placeholder:text-foreground-muted focus:outline-none focus:ring-1 focus:ring-primary"
					/>
				</div>
			</div>

			{/* Content */}
			<div className="flex-1 overflow-y-auto">
				{selectedDoc ? (
					// Detail view
					<div className="p-3">
						<button
							onClick={() => setSelectedDoc(null)}
							className="text-xs text-primary hover:underline mb-2">
							← Back to list
						</button>

						<div className="space-y-3">
							<div>
								<div className="flex items-center justify-between mb-1">
									<h3 className="text-sm font-semibold text-foreground">
										{selectedDoc.title}
									</h3>
									{selectedDoc.url && (
										<a
											href={selectedDoc.url}
											target="_blank"
											rel="noopener noreferrer"
											className="text-primary hover:text-primary/80">
											<ExternalLink className="w-3.5 h-3.5" />
										</a>
									)}
								</div>
								<span className="text-xs text-foreground-muted">
									{selectedDoc.category}
								</span>
							</div>

							<p className="text-xs text-foreground">
								{selectedDoc.description}
							</p>

							{selectedDoc.syntax && (
								<div>
									<p className="text-xs font-semibold text-foreground-muted mb-1">
										Syntax
									</p>
									<pre className="text-xs bg-surface border border-border rounded p-2 overflow-x-auto">
										<code>{selectedDoc.syntax}</code>
									</pre>
								</div>
							)}

							{selectedDoc.example && (
								<div>
									<p className="text-xs font-semibold text-foreground-muted mb-1">
										Example
									</p>
									<pre className="text-xs bg-surface border border-border rounded p-2 overflow-x-auto">
										<code>{selectedDoc.example}</code>
									</pre>
								</div>
							)}
						</div>
					</div>
				) : (
					// List view
					<div>
						{Object.keys(groupedDocs).length === 0 ? (
							<div className="flex flex-col items-center justify-center h-full p-4 text-center text-foreground-muted">
								<Book className="w-8 h-8 mb-2 opacity-50" />
								<p className="text-xs">No documentation found</p>
							</div>
						) : (
							Object.entries(groupedDocs).map(([category, docs]) => (
								<div key={category}>
									<div className="px-3 py-1.5 bg-surface-hover border-b border-border">
										<span className="text-xs font-semibold text-foreground-muted uppercase tracking-wide">
											{category}
										</span>
									</div>
									<div className="divide-y divide-border">
										{docs.map((doc, index) => (
											<button
												key={index}
												onClick={() => setSelectedDoc(doc)}
												className="w-full px-3 py-2 text-left hover:bg-surface-hover transition-colors">
												<div className="flex items-start justify-between gap-2">
													<div className="flex-1 min-w-0">
														<p className="text-xs font-medium text-foreground">
															{doc.title}
														</p>
														<p className="text-xs text-foreground-muted truncate mt-0.5">
															{doc.description}
														</p>
													</div>
													{doc.url && (
														<ExternalLink className="w-3 h-3 text-foreground-muted shrink-0 mt-0.5" />
													)}
												</div>
											</button>
										))}
									</div>
								</div>
							))
						)}
					</div>
				)}
			</div>
		</div>
	);
}
