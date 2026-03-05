import { Completion, CompletionContext, snippetCompletion } from "@codemirror/autocomplete";

/**
 * Python code snippets for common patterns
 */
export const PYTHON_SNIPPETS: Record<string, { template: string; detail: string }> = {
	def: {
		template: "def ${1:function_name}(${2:params}):\n\t${3:pass}",
		detail: "function definition",
	},
	class: {
		template: "class ${1:ClassName}:\n\tdef __init__(self${2:, params}):\n\t\t${3:pass}",
		detail: "class definition",
	},
	if: {
		template: "if ${1:condition}:\n\t${2:pass}",
		detail: "if statement",
	},
	elif: {
		template: "elif ${1:condition}:\n\t${2:pass}",
		detail: "elif statement",
	},
	else: {
		template: "else:\n\t${1:pass}",
		detail: "else statement",
	},
	for: {
		template: "for ${1:item} in ${2:items}:\n\t${3:pass}",
		detail: "for loop",
	},
	while: {
		template: "while ${1:condition}:\n\t${2:pass}",
		detail: "while loop",
	},
	try: {
		template: "try:\n\t${1:pass}\nexcept ${2:Exception} as e:\n\t${3:pass}",
		detail: "try-except block",
	},
	tryf: {
		template: "try:\n\t${1:pass}\nexcept ${2:Exception} as e:\n\t${3:pass}\nfinally:\n\t${4:pass}",
		detail: "try-except-finally block",
	},
	with: {
		template: "with ${1:expression} as ${2:variable}:\n\t${3:pass}",
		detail: "with statement",
	},
	main: {
		template: 'if __name__ == "__main__":\n\t${1:main()}',
		detail: "main entry point",
	},
	init: {
		template: "def __init__(self${1:, params}):\n\t${2:pass}",
		detail: "__init__ method",
	},
	prop: {
		template: "@property\ndef ${1:name}(self):\n\treturn self._${1:name}",
		detail: "property decorator",
	},
	setter: {
		template: "@${1:name}.setter\ndef ${1:name}(self, value):\n\tself._${1:name} = value",
		detail: "property setter",
	},
	dunder: {
		template: "def __${1:str}__(self):\n\t${2:pass}",
		detail: "dunder method",
	},
	lambda: {
		template: "lambda ${1:x}: ${2:x}",
		detail: "lambda function",
	},
	listcomp: {
		template: "[${1:item} for ${1:item} in ${2:items}]",
		detail: "list comprehension",
	},
	dictcomp: {
		template: "{${1:key}: ${2:value} for ${1:key}, ${2:value} in ${3:items}}",
		detail: "dict comprehension",
	},
	import: {
		template: "import ${1:module}",
		detail: "import statement",
	},
	from: {
		template: "from ${1:module} import ${2:name}",
		detail: "from-import statement",
	},

	// File I/O patterns
	readfile: {
		template: "with open('${1:filename.txt}', 'r') as f:\n\t${2:content = f.read()}",
		detail: "read file",
	},
	writefile: {
		template: "with open('${1:filename.txt}', 'w') as f:\n\tf.write(${2:content})",
		detail: "write file",
	},
	readlines: {
		template: "with open('${1:filename.txt}', 'r') as f:\n\t${2:lines = f.readlines()}",
		detail: "read file lines",
	},
	jsonload: {
		template: "import json\n\nwith open('${1:file.json}', 'r') as f:\n\t${2:data} = json.load(f)",
		detail: "load JSON file",
	},
	jsondump: {
		template: "import json\n\nwith open('${1:file.json}', 'w') as f:\n\tjson.dump(${2:data}, f, indent=2)",
		detail: "save JSON file",
	},
	csvread: {
		template: "import csv\n\nwith open('${1:file.csv}', 'r') as f:\n\treader = csv.DictReader(f)\n\t${2:for row in reader:\n\t\tpass}",
		detail: "read CSV file",
	},
	csvwrite: {
		template: "import csv\n\nwith open('${1:file.csv}', 'w', newline='') as f:\n\twriter = csv.DictWriter(f, fieldnames=${2:['field1', 'field2']})\n\twriter.writeheader()\n\t${3:writer.writerow({'field1': 'value1'})}",
		detail: "write CSV file",
	},

	// HTTP/API patterns
	reqget: {
		template: "import requests\n\nresponse = requests.get('${1:url}')\nif response.status_code == 200:\n\t${2:data = response.json()}",
		detail: "HTTP GET request",
	},
	reqpost: {
		template: "import requests\n\nresponse = requests.post('${1:url}', json=${2:data})\nif response.status_code == 200:\n\t${3:result = response.json()}",
		detail: "HTTP POST request",
	},
	reqheaders: {
		template: "import requests\n\nheaders = {'Authorization': '${1:Bearer token}'}\nresponse = requests.get('${2:url}', headers=headers)",
		detail: "HTTP request with headers",
	},
	asyncget: {
		template: "import aiohttp\n\nasync def fetch():\n\tasync with aiohttp.ClientSession() as session:\n\t\tasync with session.get('${1:url}') as response:\n\t\t\treturn await response.json()",
		detail: "async HTTP GET",
	},

	// Database patterns
	sqlite: {
		template: "import sqlite3\n\nconn = sqlite3.connect('${1:database.db}')\ncursor = conn.cursor()\ncursor.execute('${2:SELECT * FROM table}')\n${3:results = cursor.fetchall()}\nconn.close()",
		detail: "SQLite database",
	},
	sqlinsert: {
		template: "cursor.execute('INSERT INTO ${1:table} (${2:col1, col2}) VALUES (?, ?)', (${3:val1, val2}))\nconn.commit()",
		detail: "SQL INSERT",
	},

	// Framework-specific event handlers
	tkcommand: {
		template: "def ${1:on_click}():\n\t${2:pass}\n\n${3:button}.config(command=${1:on_click})",
		detail: "Tkinter button command",
	},
	tkbind: {
		template: "${1:widget}.bind('<${2:Button-1}>', ${3:on_click})",
		detail: "Tkinter event binding",
	},
	pyqtslot: {
		template: "@pyqtSlot()\ndef ${1:on_clicked}(self):\n\t${2:pass}",
		detail: "PyQt slot decorator",
	},
	pyqtconnect: {
		template: "${1:widget}.${2:clicked}.connect(self.${3:on_clicked})",
		detail: "PyQt signal connection",
	},

	// Common algorithms
	binarysearch: {
		template: "def binary_search(arr, target):\n\tleft, right = 0, len(arr) - 1\n\twhile left <= right:\n\t\tmid = (left + right) // 2\n\t\tif arr[mid] == target:\n\t\t\treturn mid\n\t\telif arr[mid] < target:\n\t\t\tleft = mid + 1\n\t\telse:\n\t\t\tright = mid - 1\n\treturn -1",
		detail: "binary search algorithm",
	},
	quicksort: {
		template: "def quicksort(arr):\n\tif len(arr) <= 1:\n\t\treturn arr\n\tpivot = arr[len(arr) // 2]\n\tleft = [x for x in arr if x < pivot]\n\tmiddle = [x for x in arr if x == pivot]\n\tright = [x for x in arr if x > pivot]\n\treturn quicksort(left) + middle + quicksort(right)",
		detail: "quicksort algorithm",
	},
	fibonacci: {
		template: "def fibonacci(n):\n\tif n <= 1:\n\t\treturn n\n\treturn fibonacci(n-1) + fibonacci(n-2)",
		detail: "fibonacci recursive",
	},
	fibiter: {
		template: "def fibonacci_iter(n):\n\ta, b = 0, 1\n\tfor _ in range(n):\n\t\ta, b = b, a + b\n\treturn a",
		detail: "fibonacci iterative",
	},

	// Data structures
	deque: {
		template: "from collections import deque\n\n${1:queue} = deque()",
		detail: "double-ended queue",
	},
	counter: {
		template: "from collections import Counter\n\n${1:counts} = Counter(${2:items})",
		detail: "Counter collection",
	},
	defaultdict: {
		template: "from collections import defaultdict\n\n${1:dd} = defaultdict(${2:list})",
		detail: "defaultdict collection",
	},

	// Async/await patterns
	async: {
		template: "async def ${1:function_name}(${2:params}):\n\t${3:pass}",
		detail: "async function",
	},
	await: {
		template: "await ${1:async_function()}",
		detail: "await expression",
	},
	asyncfor: {
		template: "async for ${1:item} in ${2:async_iterator}:\n\t${3:pass}",
		detail: "async for loop",
	},
	asyncwith: {
		template: "async with ${1:context_manager} as ${2:cm}:\n\t${3:pass}",
		detail: "async with statement",
	},

	// Testing patterns
	unittest: {
		template: "import unittest\n\nclass Test${1:Name}(unittest.TestCase):\n\tdef test_${2:something}(self):\n\t\tself.assertEqual(${3:actual}, ${4:expected})\n\nif __name__ == '__main__':\n\tunittest.main()",
		detail: "unittest test case",
	},
	pytest: {
		template: "def test_${1:something}():\n\tassert ${2:actual} == ${3:expected}",
		detail: "pytest test function",
	},
	fixture: {
		template: "@pytest.fixture\ndef ${1:fixture_name}():\n\t${2:return value}",
		detail: "pytest fixture",
	},

	// Logging
	logging: {
		template: "import logging\n\nlogging.basicConfig(level=logging.${1:INFO})\nlogger = logging.getLogger(__name__)\n\nlogger.${2:info}('${3:message}')",
		detail: "logging setup",
	},

	// Decorators
	decorator: {
		template: "def ${1:decorator_name}(func):\n\tdef wrapper(*args, **kwargs):\n\t\t${2:# Before call}\n\t\tresult = func(*args, **kwargs)\n\t\t${3:# After call}\n\t\treturn result\n\treturn wrapper",
		detail: "function decorator",
	},
	timer: {
		template: "import time\n\ndef timer(func):\n\tdef wrapper(*args, **kwargs):\n\t\tstart = time.time()\n\t\tresult = func(*args, **kwargs)\n\t\tend = time.time()\n\t\tprint(f'{func.__name__} took {end - start:.2f}s')\n\t\treturn result\n\treturn wrapper",
		detail: "timer decorator",
	},

	// Context managers
	contextmgr: {
		template: "from contextlib import contextmanager\n\n@contextmanager\ndef ${1:resource}():\n\t${2:# Setup}\n\ttry:\n\t\tyield ${3:value}\n\tfinally:\n\t\t${4:# Cleanup}",
		detail: "context manager",
	},

	// Type hints
	typehint: {
		template: "def ${1:function}(${2:param}: ${3:str}) -> ${4:None}:\n\t${5:pass}",
		detail: "function with type hints",
	},
	typealias: {
		template: "from typing import ${1:List}\n\n${2:Items} = ${1:List}[${3:str}]",
		detail: "type alias",
	},

	// Dataclasses
	dataclass: {
		template: "from dataclasses import dataclass, field\n\n@dataclass\nclass ${1:MyClass}:\n\t${2:name}: str\n\t${3:value}: int = 0\n\t${4:tags}: list = field(default_factory=list)",
		detail: "dataclass definition",
	},
	dataclasspost: {
		template: "def __post_init__(self):\n\t${1:# post-init processing}\n\tpass",
		detail: "dataclass __post_init__",
	},

	// Enums
	enum: {
		template: "from enum import Enum, auto\n\nclass ${1:Status}(Enum):\n\t${2:PENDING} = auto()\n\t${3:ACTIVE} = auto()\n\t${4:DONE} = auto()",
		detail: "Enum definition",
	},
	intenum: {
		template: "from enum import IntEnum\n\nclass ${1:Color}(IntEnum):\n\t${2:RED} = ${3:1}\n\t${4:GREEN} = ${5:2}\n\t${6:BLUE} = ${7:3}",
		detail: "IntEnum definition",
	},

	// Named tuple
	namedtuple: {
		template: "from collections import namedtuple\n\n${1:Point} = namedtuple('${1:Point}', ['${2:x}', '${3:y}'])",
		detail: "namedtuple definition",
	},
	typednamedtuple: {
		template: "from typing import NamedTuple\n\nclass ${1:Point}(NamedTuple):\n\t${2:x}: float\n\t${3:y}: float\n\t${4:label}: str = ''",
		detail: "typed NamedTuple",
	},

	// Pathlib
	pathlib: {
		template: "from pathlib import Path\n\n${1:base} = Path('${2:.}')\n${3:for f in base.rglob('${4:*.txt}'):\n\tprint(f)}",
		detail: "pathlib Path usage",
	},
	pathlibread: {
		template: "from pathlib import Path\n\ntext = Path('${1:file.txt}').read_text(encoding='utf-8')",
		detail: "pathlib read file",
	},
	pathlibwrite: {
		template: "from pathlib import Path\n\nPath('${1:file.txt}').write_text(${2:content}, encoding='utf-8')",
		detail: "pathlib write file",
	},

	// Regular expressions
	regex: {
		template: "import re\n\npattern = re.compile(r'${1:pattern}')\nmatch = pattern.${2:search}(${3:text})\nif match:\n\t${4:print(match.group())}",
		detail: "regex compile and search",
	},
	regexfind: {
		template: "import re\n\nresults = re.findall(r'${1:pattern}', ${2:text})",
		detail: "regex findall",
	},
	regexsub: {
		template: "import re\n\nresult = re.sub(r'${1:pattern}', '${2:replacement}', ${3:text})",
		detail: "regex substitute",
	},

	// Threading
	thread: {
		template: "import threading\n\ndef ${1:worker}(${2:args}):\n\t${3:pass}\n\nt = threading.Thread(target=${1:worker}, args=(${2:args},))\nt.daemon = True\nt.start()\nt.join()",
		detail: "thread worker",
	},
	threadlock: {
		template: "import threading\n\n${1:lock} = threading.Lock()\n\nwith ${1:lock}:\n\t${2:# critical section}",
		detail: "thread lock",
	},
	threadevent: {
		template: "import threading\n\n${1:stop_event} = threading.Event()\n\ndef ${2:worker}():\n\twhile not ${1:stop_event}.is_set():\n\t\t${3:pass}\n\n${1:stop_event}.set()",
		detail: "thread stop event",
	},
	threadpool: {
		template: "from concurrent.futures import ThreadPoolExecutor\n\nwith ThreadPoolExecutor(max_workers=${1:4}) as executor:\n\t${2:futures} = [executor.submit(${3:fn}, arg) for arg in ${4:items}]\n\t${5:results = [f.result() for f in futures]}",
		detail: "thread pool executor",
	},
	processpool: {
		template: "from concurrent.futures import ProcessPoolExecutor\n\nwith ProcessPoolExecutor(max_workers=${1:4}) as executor:\n\t${2:results} = list(executor.map(${3:fn}, ${4:items}))",
		detail: "process pool executor",
	},

	// Queue
	queue: {
		template: "import queue\n\n${1:q} = queue.Queue(maxsize=${2:0})\n${1:q}.put(${3:item})\n${4:item} = ${1:q}.get()\n${1:q}.task_done()",
		detail: "thread-safe queue",
	},

	// Environment & config
	environ: {
		template: "import os\n\n${1:value} = os.environ.get('${2:ENV_VAR}', '${3:default}')",
		detail: "environment variable",
	},
	dotenv: {
		template: "from dotenv import load_dotenv\nimport os\n\nload_dotenv()\n${1:value} = os.environ.get('${2:MY_VAR}')",
		detail: "load .env file",
	},
	argparse: {
		template: "import argparse\n\nparser = argparse.ArgumentParser(description='${1:My program}')\nparser.add_argument('--${2:input}', type=str, required=True, help='${3:Input file}')\nparser.add_argument('--${4:verbose}', action='store_true', help='${5:Enable verbose output}')\nargs = parser.parse_args()",
		detail: "argparse CLI arguments",
	},
	configini: {
		template: "import configparser\n\nconfig = configparser.ConfigParser()\nconfig.read('${1:config.ini}')\n${2:value} = config['${3:section}']['${4:key}']",
		detail: "configparser INI file",
	},

	// Serialization
	pickle: {
		template: "import pickle\n\n# Save\nwith open('${1:data.pkl}', 'wb') as f:\n\tpickle.dump(${2:obj}, f)\n\n# Load\nwith open('${1:data.pkl}', 'rb') as f:\n\t${3:loaded} = pickle.load(f)",
		detail: "pickle serialize/deserialize",
	},

	// Comprehensions
	setcomp: {
		template: "{${1:item} for ${1:item} in ${2:items}}",
		detail: "set comprehension",
	},
	genexpr: {
		template: "(${1:item} for ${1:item} in ${2:items} if ${3:condition})",
		detail: "generator expression",
	},

	// Modern Python
	walrus: {
		template: "if ${1:n} := ${2:len(items)}:\n\tprint(f'Found {${1:n}} items')",
		detail: "walrus operator :=",
	},
	match: {
		template: "match ${1:command}:\n\tcase '${2:quit}':\n\t\t${3:pass}\n\tcase '${4:hello}':\n\t\t${5:pass}\n\tcase _:\n\t\t${6:pass}",
		detail: "match/case statement (Python 3.10+)",
	},
	fstring: {
		template: "f'${1:Hello}, {${2:name}}! You are {${3:age}} years old.'",
		detail: "f-string",
	},

	// OOP patterns
	abstractclass: {
		template: "from abc import ABC, abstractmethod\n\nclass ${1:Base}(ABC):\n\t@abstractmethod\n\tdef ${2:method}(self):\n\t\t...\n\nclass ${3:Concrete}(${1:Base}):\n\tdef ${2:method}(self):\n\t\t${4:pass}",
		detail: "abstract base class",
	},
	singleton: {
		template: "class ${1:Singleton}:\n\t_instance = None\n\n\tdef __new__(cls):\n\t\tif cls._instance is None:\n\t\t\tcls._instance = super().__new__(cls)\n\t\treturn cls._instance",
		detail: "singleton pattern",
	},
	classmethod: {
		template: "@classmethod\ndef ${1:from_string}(cls, ${2:s}: str) -> '${3:MyClass}':\n\t${4:return cls()}",
		detail: "classmethod factory",
	},
	staticmethod: {
		template: "@staticmethod\ndef ${1:validate}(${2:value}):\n\t${3:return bool(value)}",
		detail: "staticmethod",
	},
	repr: {
		template: "def __repr__(self):\n\treturn f'${1:MyClass}(${2:field}={self.${2:field}!r})'",
		detail: "__repr__ method",
	},
	eq: {
		template: "def __eq__(self, other):\n\tif not isinstance(other, type(self)):\n\t\treturn NotImplemented\n\treturn ${1:self.id == other.id}",
		detail: "__eq__ method",
	},

	// More HTTP
	reqput: {
		template: "import requests\n\nresponse = requests.put('${1:url}', json=${2:data})\nif response.status_code == 200:\n\t${3:result = response.json()}",
		detail: "HTTP PUT request",
	},
	reqdel: {
		template: "import requests\n\nresponse = requests.delete('${1:url}')\nif response.status_code in (200, 204):\n\t${2:pass}",
		detail: "HTTP DELETE request",
	},

	// More SQLite
	sqlcreate: {
		template: "cursor.execute('''\n\tCREATE TABLE IF NOT EXISTS ${1:users} (\n\t\tid INTEGER PRIMARY KEY AUTOINCREMENT,\n\t\t${2:name} TEXT NOT NULL,\n\t\t${3:email} TEXT UNIQUE\n\t)\n''')\nconn.commit()",
		detail: "SQL CREATE TABLE",
	},
	sqlselect: {
		template: "cursor.execute('SELECT * FROM ${1:table} WHERE ${2:column} = ?', (${3:value},))\nrows = cursor.fetchall()",
		detail: "SQL SELECT with WHERE",
	},
	sqlupdate: {
		template: "cursor.execute('UPDATE ${1:table} SET ${2:column} = ? WHERE id = ?', (${3:value}, ${4:id}))\nconn.commit()",
		detail: "SQL UPDATE",
	},
	sqldel: {
		template: "cursor.execute('DELETE FROM ${1:table} WHERE id = ?', (${2:id},))\nconn.commit()",
		detail: "SQL DELETE",
	},

	// Functools
	cacheresult: {
		template: "from functools import lru_cache\n\n@lru_cache(maxsize=${1:128})\ndef ${2:expensive_fn}(${3:n}):\n\t${4:pass}",
		detail: "lru_cache memoization",
	},
	partial: {
		template: "from functools import partial\n\n${1:double} = partial(${2:multiply}, ${3:2})",
		detail: "functools.partial",
	},
	reduce: {
		template: "from functools import reduce\n\n${1:total} = reduce(lambda acc, x: acc + x, ${2:items}, ${3:0})",
		detail: "functools.reduce",
	},

	// Itertools
	chain: {
		template: "from itertools import chain\n\nfor item in chain(${1:list1}, ${2:list2}):\n\t${3:pass}",
		detail: "itertools.chain",
	},
	product: {
		template: "from itertools import product\n\nfor ${1:combo} in product(${2:range(3)}, repeat=${3:2}):\n\t${4:pass}",
		detail: "itertools.product",
	},
	groupby: {
		template: "from itertools import groupby\n\nfor ${1:key}, ${2:group} in groupby(${3:sorted_items}, key=lambda x: x['${4:field}']):\n\t${5:items = list(group)}",
		detail: "itertools.groupby",
	},

	// Math & random
	mathops: {
		template: "import math\n\n${1:result} = math.${2:sqrt}(${3:16})",
		detail: "math module",
	},
	randint: {
		template: "import random\n\n${1:n} = random.randint(${2:1}, ${3:100})",
		detail: "random integer",
	},
	randchoice: {
		template: "import random\n\n${1:item} = random.choice(${2:items})",
		detail: "random choice",
	},
	shuffle: {
		template: "import random\n\nrandom.shuffle(${1:items})",
		detail: "shuffle list in place",
	},

	// Hashing
	hashlib: {
		template: "import hashlib\n\n${1:h} = hashlib.sha256(${2:data}.encode()).hexdigest()",
		detail: "SHA-256 hash",
	},

	// OS & filesystem
	oslist: {
		template: "import os\n\nfor ${1:item} in os.listdir('${2:.}'):\n\t${3:print(item)}",
		detail: "list directory",
	},
	oswalk: {
		template: "import os\n\nfor root, dirs, files in os.walk('${1:.}'):\n\tfor file in files:\n\t\t${2:print(os.path.join(root, file))}",
		detail: "walk directory tree",
	},
	osenv: {
		template: "import os\n\n${1:home} = os.path.expanduser('~')\n${2:cwd} = os.getcwd()",
		detail: "os path helpers",
	},

	// Subprocess
	subprocess: {
		template: "import subprocess\n\nresult = subprocess.run(\n\t[${1:'ls', '-la'}],\n\tcapture_output=True,\n\ttext=True,\n\tcheck=True,\n)\nprint(result.stdout)",
		detail: "subprocess.run",
	},

	// Copy
	deepcopy: {
		template: "from copy import deepcopy\n\n${1:clone} = deepcopy(${2:original})",
		detail: "deep copy object",
	},

	// String helpers
	strjoin: {
		template: "'${1:, }'.join(${2:items})",
		detail: "join iterable to string",
	},
	strsplit: {
		template: "${1:parts} = ${2:text}.split('${3:,}')",
		detail: "split string",
	},
	strstrip: {
		template: "${1:clean} = ${2:text}.strip()",
		detail: "strip whitespace",
	},
	textwrap: {
		template: "import textwrap\n\n${1:wrapped} = textwrap.fill(${2:text}, width=${3:80})",
		detail: "textwrap.fill",
	},
};

/**
 * Python standard library completions by module
 */
export const STDLIB_COMPLETIONS: Record<string, string[]> = {
	tkinter: [
		"Tk",
		"Label",
		"Button",
		"Entry",
		"Text",
		"Frame",
		"Canvas",
		"Listbox",
		"Menu",
		"Toplevel",
		"Scrollbar",
		"Scale",
		"Checkbutton",
		"Radiobutton",
		"Spinbox",
		"LabelFrame",
		"PanedWindow",
		"Message",
		"OptionMenu",
	],
	"tkinter.ttk": [
		"Button",
		"Checkbutton",
		"Combobox",
		"Entry",
		"Frame",
		"Label",
		"LabelFrame",
		"Menubutton",
		"Notebook",
		"PanedWindow",
		"Progressbar",
		"Radiobutton",
		"Scale",
		"Scrollbar",
		"Separator",
		"Sizegrip",
		"Spinbox",
		"Treeview",
	],
	"tkinter.messagebox": [
		"showinfo",
		"showwarning",
		"showerror",
		"askquestion",
		"askyesno",
		"askokcancel",
		"askretrycancel",
	],
	"tkinter.filedialog": [
		"askopenfilename",
		"asksaveasfilename",
		"askdirectory",
		"askopenfilenames",
		"asksaveasfile",
		"askopenfile",
		"askopenfiles",
	],
	"tkinter.colorchooser": ["askcolor"],
	customtkinter: [
		"CTk",
		"CTkButton",
		"CTkLabel",
		"CTkEntry",
		"CTkTextbox",
		"CTkFrame",
		"CTkScrollableFrame",
		"CTkCheckBox",
		"CTkRadioButton",
		"CTkSwitch",
		"CTkSlider",
		"CTkProgressBar",
		"CTkComboBox",
		"CTkOptionMenu",
		"CTkSegmentedButton",
		"CTkTabview",
		"CTkScrollbar",
		"CTkImage",
		"CTkFont",
		"set_appearance_mode",
		"set_default_color_theme",
	],
	PyQt5: ["QtWidgets", "QtCore", "QtGui"],
	"PyQt5.QtWidgets": [
		"QApplication",
		"QMainWindow",
		"QWidget",
		"QPushButton",
		"QLabel",
		"QLineEdit",
		"QTextEdit",
		"QCheckBox",
		"QRadioButton",
		"QComboBox",
		"QSpinBox",
		"QSlider",
		"QProgressBar",
		"QDialog",
		"QMessageBox",
		"QFileDialog",
		"QColorDialog",
		"QVBoxLayout",
		"QHBoxLayout",
		"QGridLayout",
		"QFormLayout",
	],
	"PyQt5.QtCore": ["Qt", "QTimer", "QThread", "Signal", "Slot", "pyqtSignal", "pyqtSlot"],
	"PyQt5.QtGui": ["QIcon", "QPixmap", "QFont", "QColor", "QPalette", "QPainter"],
	wx: [
		"App", "Frame", "Panel", "Dialog", "Button", "StaticText", "TextCtrl",
		"CheckBox", "RadioButton", "RadioBox", "ComboBox", "Choice", "ListBox",
		"Slider", "SpinCtrl", "SpinCtrlDouble", "Gauge", "StaticLine",
		"StaticBitmap", "StaticBox", "TreeCtrl", "ListCtrl", "Notebook",
		"SplitterWindow", "ScrolledWindow", "MenuBar", "Menu", "MenuItem",
		"ToolBar", "StatusBar", "BoxSizer", "GridSizer", "FlexGridSizer",
		"GridBagSizer", "StaticBoxSizer", "WrapSizer", "FileDialog", "DirDialog",
		"ColourDialog", "FontDialog", "MessageBox", "MessageDialog",
		"TextEntryDialog", "SingleChoiceDialog", "Timer", "Image", "Bitmap",
		"Icon", "Font", "Colour", "Pen", "Brush", "DC", "ClientDC", "PaintDC",
		"MemoryDC", "VERTICAL", "HORIZONTAL", "ALL", "EXPAND", "ALIGN_CENTER",
		"ALIGN_LEFT", "ALIGN_RIGHT", "ID_ANY", "ID_OK", "ID_CANCEL",
		"DefaultPosition", "DefaultSize",
	],
	"wx.grid": [
		"Grid", "GridTableBase", "GridCellEditor", "GridCellRenderer",
		"GridEvent", "GridSizeEvent",
	],
	"wx.html": ["HtmlWindow"],
	"wx.lib.agw": [],
	toga: [
		"App", "MainWindow", "Window", "Box", "Button", "Label", "TextInput",
		"MultilineTextInput", "PasswordInput", "NumberInput", "Selection",
		"Switch", "Slider", "ProgressBar", "ActivityIndicator", "Divider",
		"ImageView", "WebView", "Tree", "Table", "DetailedList",
		"OptionContainer", "ScrollContainer", "SplitContainer", "Canvas",
		"DateInput", "TimeInput", "Image", "Icon", "Font", "Command",
		"Group",
	],
	"toga.style": ["Pack"],
	"toga.style.pack": [
		"COLUMN", "ROW", "LEFT", "RIGHT", "CENTER", "TOP", "BOTTOM",
		"BOLD", "ITALIC", "NORMAL", "HIDDEN", "VISIBLE", "NONE",
	],
	"toga.constants": ["Direction", "Baseline"],
	"kivy.app": ["App", "require"],
	"kivy.uix.button": ["Button"],
	"kivy.uix.label": ["Label"],
	"kivy.uix.textinput": ["TextInput"],
	"kivy.uix.checkbox": ["CheckBox"],
	"kivy.uix.slider": ["Slider"],
	"kivy.uix.progressbar": ["ProgressBar"],
	"kivy.uix.image": ["Image"],
	"kivy.uix.floatlayout": ["FloatLayout"],
	"kivy.uix.boxlayout": ["BoxLayout"],
	"kivy.uix.gridlayout": ["GridLayout"],
	"kivy.uix.scrollview": ["ScrollView"],
	"kivy.uix.popup": ["Popup"],
	"kivy.uix.spinner": ["Spinner"],
	"kivy.uix.switch": ["Switch"],
	"kivy.uix.togglebutton": ["ToggleButton"],
	"kivy.uix.tabbedpanel": ["TabbedPanel"],
	"kivy.uix.treeview": ["TreeView"],
	"kivy.uix.actionbar": ["ActionBar", "ActionView", "ActionButton", "ActionPrevious"],
	"kivy.uix.filechooser": ["FileChooserListView"],
	"kivy.uix.colorpicker": ["ColorPicker"],
	"kivy.clock": ["Clock"],
	"kivy.graphics": ["Color", "Rectangle", "Ellipse", "Line"],
	"kivy.animation": ["Animation"],
	"kivy.properties": [
		"StringProperty", "NumericProperty", "BooleanProperty", "ListProperty",
		"DictProperty", "ObjectProperty", "AliasProperty", "BoundedNumericProperty",
	],
	"kivy.lang": ["Builder"],

	// Standard library modules
	os: [
		"getcwd", "chdir", "listdir", "mkdir", "makedirs", "remove", "rmdir",
		"rename", "stat", "walk", "environ", "getenv", "putenv", "path",
		"sep", "linesep", "devnull", "cpu_count", "getpid", "getppid",
	],
	"os.path": [
		"join", "exists", "isfile", "isdir", "isabs", "abspath", "dirname",
		"basename", "splitext", "split", "expanduser", "expandvars", "realpath",
		"relpath", "commonpath", "getsize", "getmtime", "getatime",
	],
	pathlib: ["Path", "PurePath", "PurePosixPath", "PureWindowsPath"],
	sys: [
		"argv", "exit", "path", "version", "version_info", "platform",
		"stdin", "stdout", "stderr", "executable", "prefix", "modules",
		"getdefaultencoding", "getfilesystemencoding", "maxsize",
	],
	re: [
		"compile", "match", "fullmatch", "search", "findall", "finditer",
		"sub", "subn", "split", "escape", "purge", "error",
		"IGNORECASE", "MULTILINE", "DOTALL", "VERBOSE", "ASCII", "UNICODE",
	],
	datetime: [
		"datetime", "date", "time", "timedelta", "timezone", "MINYEAR", "MAXYEAR",
	],
	"datetime.datetime": [
		"now", "utcnow", "today", "fromtimestamp", "fromisoformat",
		"strptime", "strftime", "isoformat", "timestamp",
	],
	json: ["load", "loads", "dump", "dumps", "JSONDecodeError", "JSONEncoder", "JSONDecoder"],
	csv: ["reader", "writer", "DictReader", "DictWriter", "register_dialect", "field_size_limit"],
	threading: [
		"Thread", "Lock", "RLock", "Event", "Semaphore", "BoundedSemaphore",
		"Timer", "Barrier", "Condition", "current_thread", "main_thread",
		"active_count", "enumerate", "settrace", "setprofile",
	],
	queue: ["Queue", "LifoQueue", "PriorityQueue", "SimpleQueue", "Empty", "Full"],
	collections: [
		"Counter", "deque", "defaultdict", "OrderedDict", "namedtuple",
		"ChainMap", "UserDict", "UserList", "UserString",
	],
	itertools: [
		"chain", "cycle", "repeat", "count", "islice", "dropwhile", "takewhile",
		"filterfalse", "compress", "accumulate", "product", "permutations",
		"combinations", "combinations_with_replacement", "groupby", "starmap",
		"zip_longest", "pairwise",
	],
	functools: [
		"lru_cache", "cache", "cached_property", "partial", "partialmethod",
		"reduce", "wraps", "total_ordering", "singledispatch", "cmp_to_key",
	],
	dataclasses: ["dataclass", "field", "fields", "asdict", "astuple", "make_dataclass", "replace", "is_dataclass"],
	enum: ["Enum", "IntEnum", "Flag", "IntFlag", "auto", "unique"],
	typing: [
		"Any", "Union", "Optional", "List", "Dict", "Tuple", "Set", "FrozenSet",
		"Sequence", "Mapping", "Callable", "Iterator", "Generator", "Iterable",
		"Type", "ClassVar", "Final", "Literal", "TypeVar", "Generic",
		"Protocol", "overload", "cast", "TYPE_CHECKING", "NamedTuple", "TypedDict",
	],
	abc: ["ABC", "ABCMeta", "abstractmethod", "abstractclassmethod", "abstractstaticmethod", "abstractproperty"],
	contextlib: [
		"contextmanager", "asynccontextmanager", "suppress", "redirect_stdout",
		"redirect_stderr", "ExitStack", "AsyncExitStack", "closing", "nullcontext",
	],
	subprocess: [
		"run", "call", "check_call", "check_output", "Popen",
		"PIPE", "STDOUT", "DEVNULL", "CalledProcessError", "TimeoutExpired",
		"CompletedProcess",
	],
	socket: [
		"socket", "AF_INET", "AF_INET6", "AF_UNIX", "SOCK_STREAM", "SOCK_DGRAM",
		"SOL_SOCKET", "SO_REUSEADDR", "gethostname", "gethostbyname",
		"getaddrinfo", "create_connection", "create_server",
	],
	math: [
		"pi", "e", "tau", "inf", "nan", "sqrt", "pow", "log", "log2", "log10",
		"exp", "floor", "ceil", "trunc", "fabs", "factorial", "gcd", "lcm",
		"sin", "cos", "tan", "asin", "acos", "atan", "atan2", "degrees", "radians",
		"comb", "perm", "isclose", "isfinite", "isinf", "isnan",
	],
	random: [
		"random", "randint", "randrange", "choice", "choices", "sample",
		"shuffle", "uniform", "gauss", "normalvariate", "seed", "getstate", "setstate",
	],
	hashlib: [
		"md5", "sha1", "sha224", "sha256", "sha384", "sha512", "sha3_256",
		"new", "algorithms_available", "algorithms_guaranteed",
	],
	base64: ["b64encode", "b64decode", "urlsafe_b64encode", "urlsafe_b64decode", "b32encode", "b32decode"],
	io: ["StringIO", "BytesIO", "TextIOWrapper", "BufferedReader", "BufferedWriter", "FileIO"],
	time: ["time", "time_ns", "sleep", "perf_counter", "perf_counter_ns", "process_time", "gmtime", "localtime", "mktime", "strftime"],
	copy: ["copy", "deepcopy", "error"],
	pprint: ["pprint", "pformat", "PrettyPrinter"],
	textwrap: ["wrap", "fill", "shorten", "dedent", "indent", "TextWrapper"],
	logging: [
		"getLogger", "basicConfig", "debug", "info", "warning", "error", "critical",
		"Logger", "Handler", "FileHandler", "StreamHandler", "Formatter",
		"Filter", "LogRecord", "DEBUG", "INFO", "WARNING", "ERROR", "CRITICAL",
	],
	"urllib.parse": [
		"urlparse", "urlunparse", "urljoin", "urlencode", "urldecode",
		"quote", "quote_plus", "unquote", "unquote_plus", "parse_qs", "parse_qsl",
	],
	"urllib.request": ["urlopen", "urlretrieve", "Request", "build_opener", "install_opener"],
	struct: ["pack", "unpack", "calcsize", "pack_into", "unpack_from", "iter_unpack"],
	weakref: ["ref", "WeakValueDictionary", "WeakKeyDictionary", "WeakSet", "proxy", "finalize"],
	"typing_extensions": ["Self", "Never", "LiteralString", "TypeAlias", "ParamSpec", "Concatenate"],
};

/**
 * Common Python built-ins and keywords
 */
export const PYTHON_BUILTINS = [
	// Output & input
	"print", "input",
	// Type constructors
	"str", "int", "float", "bool", "bytes", "bytearray", "complex",
	"list", "dict", "tuple", "set", "frozenset", "memoryview",
	// Type inspection
	"type", "isinstance", "issubclass", "callable",
	// Object inspection
	"id", "hash", "repr", "vars", "dir", "globals", "locals",
	// Iteration
	"len", "range", "enumerate", "zip", "map", "filter", "reversed", "sorted",
	"iter", "next", "slice",
	// Math
	"abs", "round", "sum", "min", "max", "pow", "divmod",
	// Conversions
	"chr", "ord", "hex", "oct", "bin", "format",
	// OOP
	"object", "property", "staticmethod", "classmethod", "super",
	// Attribute access
	"getattr", "setattr", "hasattr", "delattr",
	// Misc
	"open", "print", "all", "any", "eval", "exec", "compile",
	"breakpoint", "help", "assert",
	// Sequence helpers
	"zip", "map", "filter", "enumerate", "reversed", "sorted",
	// IO
	"open",
	// Exceptions
	"Exception", "ValueError", "TypeError", "KeyError", "IndexError",
	"AttributeError", "ImportError", "OSError", "IOError", "FileNotFoundError",
	"FileExistsError", "PermissionError", "TimeoutError", "RuntimeError",
	"StopIteration", "GeneratorExit", "SystemExit", "KeyboardInterrupt",
	"NotImplementedError", "ArithmeticError", "ZeroDivisionError",
	"OverflowError", "MemoryError", "RecursionError", "BufferError",
	"UnicodeError", "UnicodeDecodeError", "UnicodeEncodeError",
	"AssertionError", "NameError", "UnboundLocalError",
	"LookupError", "SyntaxError", "IndentationError",
	"Warning", "UserWarning", "DeprecationWarning", "FutureWarning",
	// Constants
	"True", "False", "None", "NotImplemented", "Ellipsis",
];

/**
 * Framework-specific snippets (only shown when the matching framework is active)
 */
export const FRAMEWORK_SNIPPETS: Record<string, Record<string, { template: string; detail: string }>> = {
	tkinter: {
		tkapp: {
			template: "import tkinter as tk\nfrom tkinter import ttk\n\n\nclass ${1:App}(tk.Tk):\n\tdef __init__(self):\n\t\tsuper().__init__()\n\t\tself.title('${2:My App}')\n\t\tself.geometry('${3:800x600}')\n\t\tself._build_ui()\n\n\tdef _build_ui(self):\n\t\t${4:pass}\n\n\nif __name__ == '__main__':\n\tapp = ${1:App}()\n\tapp.mainloop()",
			detail: "Full Tkinter App skeleton",
		},
		tkdialog: {
			template: "from tkinter import messagebox\n\nmessagebox.${1:showinfo}('${2:Title}', '${3:Message}')",
			detail: "Tkinter messagebox dialog",
		},
		tkyesno: {
			template: "from tkinter import messagebox\n\nif messagebox.askyesno('${1:Confirm}', '${2:Are you sure?}'):\n\t${3:pass}",
			detail: "Tkinter yes/no dialog",
		},
		tkfiledialog: {
			template: "from tkinter import filedialog\n\npath = filedialog.askopenfilename(\n\ttitle='${1:Open File}',\n\tfiletypes=[('${2:Text files}', '*.${3:txt}'), ('All files', '*.*')]\n)",
			detail: "Tkinter open file dialog",
		},
		tksavedialog: {
			template: "from tkinter import filedialog\n\npath = filedialog.asksaveasfilename(\n\ttitle='${1:Save File}',\n\tdefaultextension='.${2:txt}',\n\tfiletypes=[('${3:Text files}', '*.${2:txt}')]\n)",
			detail: "Tkinter save file dialog",
		},
		tkcolordlg: {
			template: "from tkinter import colorchooser\n\n${1:color} = colorchooser.askcolor(title='${2:Choose Color}')[1]",
			detail: "Tkinter color chooser",
		},
		tkcanvas: {
			template: "canvas = tk.Canvas(self, width=${1:400}, height=${2:300}, bg='${3:white}')\ncanvas.pack(fill=tk.BOTH, expand=True)\ncanvas.create_${4:rectangle}(${5:10, 10, 100, 100}, fill='${6:blue}')",
			detail: "Tkinter canvas drawing",
		},
		tkafter: {
			template: "def ${1:update}(self):\n\t${2:# update logic here}\n\tself.after(${3:1000}, self.${1:update})\n\n# Start the loop\nself.after(${3:1000}, self.${1:update})",
			detail: "Tkinter after() timer loop",
		},
		tktoplevel: {
			template: "${1:dialog} = tk.Toplevel(self)\n${1:dialog}.title('${2:Dialog}')\n${1:dialog}.geometry('${3:400x300}')\n${1:dialog}.grab_set()  # modal\n${1:dialog}.transient(self)",
			detail: "Tkinter Toplevel modal dialog",
		},
		tkmenu: {
			template: "menubar = tk.Menu(self)\nself.config(menu=menubar)\n\n${1:file_menu} = tk.Menu(menubar, tearoff=0)\nmenubar.add_cascade(label='${2:File}', menu=${1:file_menu})\n${1:file_menu}.add_command(label='${3:Open}', command=self.${4:on_open})\n${1:file_menu}.add_separator()\n${1:file_menu}.add_command(label='Exit', command=self.quit)",
			detail: "Tkinter menubar setup",
		},
		tkscrolltext: {
			template: "scrollbar = tk.Scrollbar(${1:frame})\ntext = tk.Text(${1:frame}, yscrollcommand=scrollbar.set)\nscrollbar.config(command=text.yview)\nscrollbar.pack(side=tk.RIGHT, fill=tk.Y)\ntext.pack(side=tk.LEFT, fill=tk.BOTH, expand=True)",
			detail: "Tkinter text with scrollbar",
		},
		tkgrid: {
			template: "${1:widget}.grid(row=${2:0}, column=${3:0}, padx=${4:5}, pady=${5:5}, sticky='${6:nsew}')\nself.${7:frame}.columnconfigure(${3:0}, weight=1)\nself.${7:frame}.rowconfigure(${2:0}, weight=1)",
			detail: "Tkinter grid layout",
		},
		tkpack: {
			template: "${1:widget}.pack(side=${2:tk.TOP}, fill=${3:tk.X}, expand=${4:False}, padx=${5:5}, pady=${6:5})",
			detail: "Tkinter pack layout",
		},
		tkstringyar: {
			template: "${1:var} = tk.StringVar(value='${2:default}')\n${1:var}.trace_add('write', lambda *_: self.${3:on_change}())",
			detail: "Tkinter StringVar with trace",
		},
		tkintvar: {
			template: "${1:var} = tk.IntVar(value=${2:0})\n${1:var}.trace_add('write', lambda *_: self.${3:on_change}())",
			detail: "Tkinter IntVar with trace",
		},
	},
	customtkinter: {
		ctkcommand: {
			template: "def ${1:on_click}():\n\t${2:pass}\n\n${3:button}.configure(command=${1:on_click})",
			detail: "CTk button command",
		},
		ctkbind: {
			template: "${1:widget}.bind('<${2:Button-1}>', ${3:callback})",
			detail: "CTk event binding",
		},
		ctkcallback: {
			template: "def ${1:callback}(self):\n\t${2:pass}",
			detail: "CTk callback method",
		},
		ctktheme: {
			template: "customtkinter.set_appearance_mode('${1:dark}')\ncustomtkinter.set_default_color_theme('${2:blue}')",
			detail: "CTk theme setup",
		},
		ctkimage: {
			template: "from PIL import Image\n${1:img} = customtkinter.CTkImage(light_image=Image.open('${2:path.png}'), size=(${3:30}, ${4:30}))",
			detail: "CTk image from file",
		},
		ctktoplevel: {
			template: "window = customtkinter.CTkToplevel(self)\nwindow.title('${1:Dialog}')\nwindow.geometry('${2:400x300}')\nwindow.grab_set()",
			detail: "CTk toplevel dialog",
		},
		ctkapp: {
			template: "import customtkinter\n\ncustomtkinter.set_appearance_mode('dark')\ncustomtkinter.set_default_color_theme('blue')\n\n\nclass ${1:App}(customtkinter.CTk):\n\tdef __init__(self):\n\t\tsuper().__init__()\n\t\tself.title('${2:My App}')\n\t\tself.geometry('${3:800x600}')\n\t\tself._build_ui()\n\n\tdef _build_ui(self):\n\t\t${4:pass}\n\n\nif __name__ == '__main__':\n\tapp = ${1:App}()\n\tapp.mainloop()",
			detail: "Full CustomTkinter App skeleton",
		},
		ctktabview: {
			template: "${1:tabs} = customtkinter.CTkTabview(self)\n${1:tabs}.pack(fill='both', expand=True, padx=10, pady=10)\n${2:tab1} = ${1:tabs}.add('${3:Tab 1}')\n${4:tab2} = ${1:tabs}.add('${5:Tab 2}')",
			detail: "CTk tabview (tabs)",
		},
		ctkscrollframe: {
			template: "${1:scroll} = customtkinter.CTkScrollableFrame(self, label_text='${2:Section}')\n${1:scroll}.pack(fill='both', expand=True, padx=10, pady=10)",
			detail: "CTk scrollable frame",
		},
		ctkdialog: {
			template: "${1:dialog} = customtkinter.CTkInputDialog(text='${2:Enter value:}', title='${3:Input}')\n${4:value} = ${1:dialog}.get_input()",
			detail: "CTk input dialog",
		},
		ctkmsgbox: {
			template: "# CTk does not include a built-in messagebox — use tkinter's\nfrom tkinter import messagebox\nmessagebox.${1:showinfo}('${2:Title}', '${3:Message}')",
			detail: "CTk-compatible messagebox",
		},
	},
	pyqt: {
		pyqtapp: {
			template: "import sys\nfrom PyQt5.QtWidgets import QApplication, QMainWindow, QWidget, QVBoxLayout\n\n\nclass ${1:MainWindow}(QMainWindow):\n\tdef __init__(self):\n\t\tsuper().__init__()\n\t\tself.setWindowTitle('${2:My App}')\n\t\tself.resize(${3:800}, ${4:600})\n\t\tself._build_ui()\n\n\tdef _build_ui(self):\n\t\tcentral = QWidget()\n\t\tself.setCentralWidget(central)\n\t\tlayout = QVBoxLayout(central)\n\t\t${5:pass}\n\n\nif __name__ == '__main__':\n\tapp = QApplication(sys.argv)\n\twin = ${1:MainWindow}()\n\twin.show()\n\tsys.exit(app.exec_())",
			detail: "Full PyQt5 App skeleton",
		},
		pyqtdialog: {
			template: "from PyQt5.QtWidgets import QDialog, QVBoxLayout, QDialogButtonBox\n\nclass ${1:MyDialog}(QDialog):\n\tdef __init__(self, parent=None):\n\t\tsuper().__init__(parent)\n\t\tself.setWindowTitle('${2:Dialog}')\n\t\tlayout = QVBoxLayout(self)\n\t\tbuttons = QDialogButtonBox(QDialogButtonBox.Ok | QDialogButtonBox.Cancel)\n\t\tbuttons.accepted.connect(self.accept)\n\t\tbuttons.rejected.connect(self.reject)\n\t\tlayout.addWidget(buttons)",
			detail: "PyQt5 QDialog",
		},
		pyqtmsgbox: {
			template: "from PyQt5.QtWidgets import QMessageBox\n\nresult = QMessageBox.${1:question}(self, '${2:Title}', '${3:Message}', QMessageBox.Yes | QMessageBox.No)\nif result == QMessageBox.Yes:\n\t${4:pass}",
			detail: "PyQt5 QMessageBox",
		},
		pyqtfiledialog: {
			template: "from PyQt5.QtWidgets import QFileDialog\n\npath, _ = QFileDialog.getOpenFileName(self, '${1:Open File}', '', '${2:All Files (*)};;${3:Text Files (*.txt)}')",
			detail: "PyQt5 QFileDialog",
		},
		pyqtthread: {
			template: "from PyQt5.QtCore import QThread, pyqtSignal\n\nclass ${1:Worker}(QThread):\n\tfinished = pyqtSignal(${2:object})\n\terror = pyqtSignal(str)\n\n\tdef run(self):\n\t\ttry:\n\t\t\t${3:result = None}\n\t\t\tself.finished.emit(${3:result})\n\t\texcept Exception as e:\n\t\t\tself.error.emit(str(e))",
			detail: "PyQt5 QThread worker",
		},
		pyqtsignal: {
			template: "from PyQt5.QtCore import pyqtSignal\n\n${1:data_changed} = pyqtSignal(${2:str})\n\ndef ${3:trigger}(self):\n\tself.${1:data_changed}.emit(${4:'value'})",
			detail: "PyQt5 custom signal",
		},
		pyqttimer: {
			template: "from PyQt5.QtCore import QTimer\n\nself.${1:timer} = QTimer(self)\nself.${1:timer}.timeout.connect(self.${2:on_tick})\nself.${1:timer}.start(${3:1000})  # ms",
			detail: "PyQt5 QTimer",
		},
		pyqtvbox: {
			template: "from PyQt5.QtWidgets import QVBoxLayout\n\nlayout = QVBoxLayout()\nlayout.setSpacing(${1:8})\nlayout.setContentsMargins(${2:10}, ${2:10}, ${2:10}, ${2:10})\nlayout.addWidget(${3:widget})\nself.setLayout(layout)",
			detail: "PyQt5 QVBoxLayout",
		},
		pyqthbox: {
			template: "from PyQt5.QtWidgets import QHBoxLayout\n\nlayout = QHBoxLayout()\nlayout.addWidget(${1:widget_left})\nlayout.addStretch()\nlayout.addWidget(${2:widget_right})\nself.setLayout(layout)",
			detail: "PyQt5 QHBoxLayout",
		},
		pyqtgrid: {
			template: "from PyQt5.QtWidgets import QGridLayout\n\nlayout = QGridLayout()\nlayout.addWidget(${1:label}, 0, 0)\nlayout.addWidget(${2:field}, 0, 1)\nlayout.setColumnStretch(1, 1)\nself.setLayout(layout)",
			detail: "PyQt5 QGridLayout",
		},
		pyqtform: {
			template: "from PyQt5.QtWidgets import QFormLayout, QLineEdit\n\nlayout = QFormLayout()\nlayout.addRow('${1:Name:}', QLineEdit())\nlayout.addRow('${2:Email:}', QLineEdit())\nself.setLayout(layout)",
			detail: "PyQt5 QFormLayout",
		},
		pyqtmenu: {
			template: "from PyQt5.QtWidgets import QMenuBar, QMenu, QAction\n\nmenubar = self.menuBar()\n${1:file_menu} = menubar.addMenu('&${2:File}')\n${3:open_action} = QAction('&${4:Open}', self)\n${3:open_action}.setShortcut('Ctrl+O')\n${3:open_action}.triggered.connect(self.${5:on_open})\n${1:file_menu}.addAction(${3:open_action})",
			detail: "PyQt5 menubar setup",
		},
		pyqttoolbar: {
			template: "from PyQt5.QtWidgets import QToolBar\nfrom PyQt5.QtGui import QIcon\n\ntoolbar = QToolBar('${1:Main Toolbar}', self)\nself.addToolBar(toolbar)\n${2:action} = toolbar.addAction(QIcon('${3:icon.png}'), '${4:Action}')\n${2:action}.triggered.connect(self.${5:on_action})",
			detail: "PyQt5 QToolBar",
		},
		pyqtstatus: {
			template: "self.statusBar().showMessage('${1:Ready}', ${2:0})  # 0 = permanent",
			detail: "PyQt5 status bar message",
		},
		pyqttable: {
			template: "from PyQt5.QtWidgets import QTableWidget, QTableWidgetItem\n\n${1:table} = QTableWidget(${2:rows}, ${3:cols}, self)\n${1:table}.setHorizontalHeaderLabels([${4:'Col1', 'Col2'}])\n${1:table}.setItem(0, 0, QTableWidgetItem('${5:value}'))",
			detail: "PyQt5 QTableWidget",
		},
		pyqttree: {
			template: "from PyQt5.QtWidgets import QTreeWidget, QTreeWidgetItem\n\n${1:tree} = QTreeWidget(self)\n${1:tree}.setHeaderLabels(['${2:Name}', '${3:Value}'])\n${4:item} = QTreeWidgetItem(${1:tree}, ['${5:Parent}', ''])\nQTreeWidgetItem(${4:item}, ['${6:Child}', '${7:val}'])\n${1:tree}.expandAll()",
			detail: "PyQt5 QTreeWidget",
		},
		pyqttabs: {
			template: "from PyQt5.QtWidgets import QTabWidget, QWidget\n\n${1:tabs} = QTabWidget(self)\n${2:tab1} = QWidget()\n${3:tab2} = QWidget()\n${1:tabs}.addTab(${2:tab1}, '${4:Tab 1}')\n${1:tabs}.addTab(${3:tab2}, '${5:Tab 2}')",
			detail: "PyQt5 QTabWidget",
		},
		pyqtsplitter: {
			template: "from PyQt5.QtWidgets import QSplitter\nfrom PyQt5.QtCore import Qt\n\n${1:splitter} = QSplitter(Qt.${2:Horizontal}, self)\n${1:splitter}.addWidget(${3:left_widget})\n${1:splitter}.addWidget(${4:right_widget})\n${1:splitter}.setSizes([${5:300}, ${6:500}])",
			detail: "PyQt5 QSplitter",
		},
		pyqtstyle: {
			template: "${1:widget}.setStyleSheet(\"\"\"\n\t${2:QPushButton} {\n\t\tbackground-color: ${3:#3b82f6};\n\t\tcolor: white;\n\t\tborder-radius: 4px;\n\t\tpadding: 6px 12px;\n\t}\n\t${2:QPushButton}:hover {\n\t\tbackground-color: ${4:#2563eb};\n\t}\n\"\"\")",
			detail: "PyQt5 setStyleSheet",
		},
	},
	pyqt6: {
		pyqt6app: {
			template: "import sys\nfrom PyQt6.QtWidgets import QApplication, QMainWindow, QWidget, QVBoxLayout\n\n\nclass ${1:MainWindow}(QMainWindow):\n\tdef __init__(self):\n\t\tsuper().__init__()\n\t\tself.setWindowTitle('${2:My App}')\n\t\tself.resize(${3:800}, ${4:600})\n\t\tself._build_ui()\n\n\tdef _build_ui(self):\n\t\tcentral = QWidget()\n\t\tself.setCentralWidget(central)\n\t\tlayout = QVBoxLayout(central)\n\t\t${5:pass}\n\n\nif __name__ == '__main__':\n\tapp = QApplication(sys.argv)\n\twin = ${1:MainWindow}()\n\twin.show()\n\tsys.exit(app.exec())",
			detail: "Full PyQt6 App skeleton",
		},
		pyqt6signal: {
			template: "from PyQt6.QtCore import pyqtSignal\n\n${1:data_changed} = pyqtSignal(${2:str})\n\ndef ${3:trigger}(self):\n\tself.${1:data_changed}.emit(${4:'value'})",
			detail: "PyQt6 custom signal",
		},
		pyqt6thread: {
			template: "from PyQt6.QtCore import QThread, pyqtSignal\n\nclass ${1:Worker}(QThread):\n\tfinished = pyqtSignal(${2:object})\n\n\tdef run(self):\n\t\t${3:result = None}\n\t\tself.finished.emit(${3:result})",
			detail: "PyQt6 QThread worker",
		},
		pyqt6timer: {
			template: "from PyQt6.QtCore import QTimer\n\nself.${1:timer} = QTimer(self)\nself.${1:timer}.timeout.connect(self.${2:on_tick})\nself.${1:timer}.start(${3:1000})",
			detail: "PyQt6 QTimer",
		},
		pyqt6dialog: {
			template: "from PyQt6.QtWidgets import QDialog, QVBoxLayout, QDialogButtonBox\n\nclass ${1:MyDialog}(QDialog):\n\tdef __init__(self, parent=None):\n\t\tsuper().__init__(parent)\n\t\tself.setWindowTitle('${2:Dialog}')\n\t\tlayout = QVBoxLayout(self)\n\t\tbuttons = QDialogButtonBox(QDialogButtonBox.StandardButton.Ok | QDialogButtonBox.StandardButton.Cancel)\n\t\tbuttons.accepted.connect(self.accept)\n\t\tbuttons.rejected.connect(self.reject)\n\t\tlayout.addWidget(buttons)",
			detail: "PyQt6 QDialog",
		},
		pyqt6msgbox: {
			template: "from PyQt6.QtWidgets import QMessageBox\n\nresult = QMessageBox.${1:question}(self, '${2:Title}', '${3:Message}', QMessageBox.StandardButton.Yes | QMessageBox.StandardButton.No)\nif result == QMessageBox.StandardButton.Yes:\n\t${4:pass}",
			detail: "PyQt6 QMessageBox",
		},
		pyqt6layout: {
			template: "from PyQt6.QtWidgets import QVBoxLayout, QHBoxLayout\n\nvlayout = QVBoxLayout()\nhlayout = QHBoxLayout()\nhlayout.addWidget(${1:widget1})\nhlayout.addWidget(${2:widget2})\nvlayout.addLayout(hlayout)\nself.setLayout(vlayout)",
			detail: "PyQt6 nested layouts",
		},
		pyqt6style: {
			template: "${1:widget}.setStyleSheet(\"\"\"\n\t${2:QPushButton} {\n\t\tbackground-color: ${3:#3b82f6};\n\t\tcolor: white;\n\t\tborder-radius: 4px;\n\t\tpadding: 6px 12px;\n\t}\n\"\"\")",
			detail: "PyQt6 setStyleSheet",
		},
	},
	wxpython: {
		wxbind: {
			template: "self.Bind(wx.${1:EVT_BUTTON}, self.${2:on_click}, ${3:widget})",
			detail: "wxPython event binding",
		},
		wxhandler: {
			template: "def ${1:on_click}(self, event):\n\t${2:pass}",
			detail: "wxPython event handler",
		},
		wxsizer: {
			template: "sizer = wx.${1:BoxSizer}(wx.${2:VERTICAL})\nsizer.Add(${3:widget}, 0, wx.ALL, 5)\nself.SetSizer(sizer)",
			detail: "wxPython sizer layout",
		},
		wxmsgbox: {
			template: "wx.MessageBox('${1:message}', '${2:title}', wx.OK | wx.ICON_INFORMATION)",
			detail: "wx message box",
		},
		wxfiledialog: {
			template: "with wx.FileDialog(self, '${1:Open file}', wildcard='${2:All files (*.*)|*.*}',\n\t\tstyle=wx.FD_OPEN | wx.FD_FILE_MUST_EXIST) as dlg:\n\tif dlg.ShowModal() == wx.ID_OK:\n\t\t${3:path = dlg.GetPath()}",
			detail: "wx file dialog",
		},
		wxtimer: {
			template: "self.${1:timer} = wx.Timer(self)\nself.Bind(wx.EVT_TIMER, self.${2:on_timer}, self.${1:timer})\nself.${1:timer}.Start(${3:1000})",
			detail: "wx timer setup",
		},
		wxmenu: {
			template: "menubar = wx.MenuBar()\n${1:file_menu} = wx.Menu()\n${1:file_menu}.Append(wx.ID_EXIT, '&Quit')\nmenubar.Append(${1:file_menu}, '&File')\nself.SetMenuBar(menubar)",
			detail: "wx menu bar setup",
		},
		wxapp: {
			template: "import wx\n\n\nclass ${1:MainFrame}(wx.Frame):\n\tdef __init__(self):\n\t\tsuper().__init__(None, title='${2:My App}', size=(${3:800}, ${4:600}))\n\t\tself.panel = wx.Panel(self)\n\t\tself._build_ui()\n\t\tself.Show()\n\n\tdef _build_ui(self):\n\t\t${5:sizer = wx.BoxSizer(wx.VERTICAL)\n\t\tself.panel.SetSizer(sizer)}\n\n\nif __name__ == '__main__':\n\tapp = wx.App()\n\t${1:MainFrame}()\n\tapp.MainLoop()",
			detail: "Full wxPython App skeleton",
		},
		wxgrid: {
			template: "import wx.grid\n\n${1:grid} = wx.grid.Grid(self.panel)\n${1:grid}.CreateGrid(${2:10}, ${3:3})\n${1:grid}.SetColLabelValue(0, '${4:Column A}')\n${1:grid}.SetCellValue(0, 0, '${5:value}')",
			detail: "wx.grid.Grid setup",
		},
		wxsplitter: {
			template: "${1:splitter} = wx.SplitterWindow(self.panel)\n${2:left} = wx.Panel(${1:splitter})\n${3:right} = wx.Panel(${1:splitter})\n${1:splitter}.SplitVertically(${2:left}, ${3:right}, ${4:200})",
			detail: "wxPython SplitterWindow",
		},
		wxtree: {
			template: "${1:tree} = wx.TreeCtrl(self.panel)\n${2:root} = ${1:tree}.AddRoot('${3:Root}')\n${4:child} = ${1:tree}.AppendItem(${2:root}, '${5:Child}')\n${1:tree}.Expand(${2:root})",
			detail: "wxPython TreeCtrl",
		},
		wxlist: {
			template: "${1:lc} = wx.ListCtrl(self.panel, style=wx.LC_REPORT)\n${1:lc}.InsertColumn(0, '${2:Name}')\n${1:lc}.InsertColumn(1, '${3:Value}')\n${1:lc}.InsertItem(0, '${4:Row 1}')\n${1:lc}.SetItem(0, 1, '${5:value}')",
			detail: "wxPython ListCtrl (report view)",
		},
		wxnotebook: {
			template: "${1:nb} = wx.Notebook(self.panel)\n${2:page1} = wx.Panel(${1:nb})\n${3:page2} = wx.Panel(${1:nb})\n${1:nb}.AddPage(${2:page1}, '${4:Tab 1}')\n${1:nb}.AddPage(${3:page2}, '${5:Tab 2}')",
			detail: "wxPython Notebook tabs",
		},
		wxtoolbar: {
			template: "tb = self.CreateToolBar()\n${1:tool} = tb.AddTool(wx.ID_ANY, '${2:Open}', wx.ArtProvider.GetBitmap(wx.ART_FILE_OPEN))\ntb.Realize()\nself.Bind(wx.EVT_TOOL, self.${3:on_open}, ${1:tool})",
			detail: "wxPython ToolBar",
		},
		wxstatusbar: {
			template: "self.status = self.CreateStatusBar(${1:2})\nself.status.SetStatusWidths([${2:-1}, ${3:120}])\nself.status.SetStatusText('${4:Ready}', 0)",
			detail: "wxPython StatusBar",
		},
	},
	toga: {
		togahandler: {
			template: "def ${1:on_press}(self, widget):\n\t${2:pass}",
			detail: "Toga event handler",
		},
		togabox: {
			template: "box = toga.Box(style=Pack(direction=${1:COLUMN}, padding=5))\nbox.add(${2:widget})",
			detail: "Toga box layout",
		},
		togadialog: {
			template: "self.main_window.info_dialog('${1:title}', '${2:message}')",
			detail: "Toga info dialog",
		},
		togaquestion: {
			template: "if self.main_window.question_dialog('${1:title}', '${2:Are you sure?}'):\n\t${3:pass}",
			detail: "Toga question dialog",
		},
		togacommand: {
			template: "cmd = toga.Command(\n\tself.${1:on_action},\n\ttext='${2:Action}',\n\ttooltip='${3:Description}',\n\tgroup=toga.Group.${4:COMMANDS},\n)",
			detail: "Toga command",
		},
		togaimage: {
			template: "${1:img} = toga.Image('${2:path.png}')\n${3:view} = toga.ImageView(image=${1:img})",
			detail: "Toga image view",
		},
		togaapp: {
			template: "import toga\nfrom toga.style import Pack\nfrom toga.style.pack import COLUMN, ROW\n\n\nclass ${1:MyApp}(toga.App):\n\tdef startup(self):\n\t\tself.main_window = toga.MainWindow(title=self.name)\n\t\tmain_box = toga.Box(style=Pack(direction=COLUMN, padding=10))\n\t\t${2:# Add widgets here}\n\t\tself.main_window.content = main_box\n\t\tself.main_window.show()\n\n\ndef main():\n\treturn ${1:MyApp}('${2:My App}', '${3:org.example.myapp}')\n\n\nif __name__ == '__main__':\n\tmain().main_loop()",
			detail: "Full Toga App skeleton",
		},
		togasplit: {
			template: "${1:split} = toga.SplitContainer(style=Pack(flex=1))\n${1:split}.content = [(${2:left_widget}, 1), (${3:right_widget}, 2)]",
			detail: "Toga SplitContainer",
		},
		togascroll: {
			template: "${1:scroll} = toga.ScrollContainer(style=Pack(flex=1))\n${1:scroll}.content = ${2:inner_box}",
			detail: "Toga ScrollContainer",
		},
		togaoptions: {
			template: "${1:tabs} = toga.OptionContainer(style=Pack(flex=1))\n${1:tabs}.add('${2:Tab 1}', ${3:tab1_content})\n${1:tabs}.add('${4:Tab 2}', ${5:tab2_content})",
			detail: "Toga OptionContainer (tabs)",
		},
		togatextinput: {
			template: "${1:field} = toga.TextInput(\n\tplaceholder='${2:Enter value...}',\n\tstyle=Pack(flex=1, padding=(0, 5)),\n)\nrow = toga.Box(style=Pack(direction=ROW, padding=5))\nrow.add(toga.Label('${3:Label:}', style=Pack(width=100)))\nrow.add(${1:field})",
			detail: "Toga labeled TextInput",
		},
		togawebview: {
			template: "${1:web} = toga.WebView(style=Pack(flex=1))\n${1:web}.url = '${2:https://example.com}'",
			detail: "Toga WebView",
		},
		togafiledialog: {
			template: "async def ${1:on_open}(self, widget):\n\tpath = await self.main_window.open_file_dialog(\n\t\ttitle='${2:Open File}',\n\t\tfile_types=['${3:txt}', '${4:py}'],\n\t)",
			detail: "Toga open file dialog",
		},
		togasavedlg: {
			template: "async def ${1:on_save}(self, widget):\n\tpath = await self.main_window.save_file_dialog(\n\t\ttitle='${2:Save File}',\n\t\tsuggested_filename='${3:output.txt}',\n\t)",
			detail: "Toga save file dialog",
		},
	},
	kivy: {
		kivyapp: {
			template: "from kivy.app import App\nfrom kivy.uix.boxlayout import BoxLayout\nfrom kivy.uix.label import Label\nfrom kivy.uix.button import Button\n\n\nclass ${1:MyApp}(App):\n\tdef build(self):\n\t\tlayout = BoxLayout(orientation='vertical', padding=10, spacing=10)\n\t\tlayout.add_widget(Label(text='${2:Hello, Kivy!}'))\n\t\t${3:btn = Button(text='Click Me')}\n\t\t${3:btn}.bind(on_press=self.on_button_press)\n\t\tlayout.add_widget(${3:btn})\n\t\treturn layout\n\n\tdef on_button_press(self, instance):\n\t\t${4:pass}\n\n\nif __name__ == '__main__':\n\t${1:MyApp}().run()",
			detail: "Basic Kivy App class template",
		},
		kivyhandler: {
			template: "def ${1:on_event}(self, instance${2:, value}):\n\t${3:pass}\n\n${4:widget}.bind(${5:on_press}=self.${1:on_event})",
			detail: "Kivy event handler with .bind()",
		},
		kivybox: {
			template: "from kivy.uix.boxlayout import BoxLayout\nfrom kivy.uix.button import Button\nfrom kivy.uix.label import Label\n\nlayout = BoxLayout(orientation='${1:vertical}', padding=${2:10}, spacing=${3:10})\nlayout.add_widget(Label(text='${4:Label}'))\nlayout.add_widget(Button(text='${5:Button}'))",
			detail: "BoxLayout container with widgets",
		},
		kivypopup: {
			template: "from kivy.uix.popup import Popup\nfrom kivy.uix.label import Label\nfrom kivy.uix.boxlayout import BoxLayout\nfrom kivy.uix.button import Button\n\ncontent = BoxLayout(orientation='vertical', padding=10, spacing=10)\ncontent.add_widget(Label(text='${1:Are you sure?}'))\n${2:close_btn} = Button(text='${3:Close}', size_hint_y=None, height=40)\ncontent.add_widget(${2:close_btn})\n\npopup = Popup(title='${4:Dialog}', content=content, size_hint=(0.8, 0.4))\n${2:close_btn}.bind(on_press=popup.dismiss)\npopup.open()",
			detail: "Popup dialog template",
		},
		kivylayout: {
			template: "from kivy.uix.floatlayout import FloatLayout\nfrom kivy.uix.button import Button\nfrom kivy.uix.label import Label\n\nlayout = FloatLayout()\nlayout.add_widget(Label(text='${1:Title}', pos_hint={'center_x': 0.5, 'top': 1}, size_hint=(${2:0.5}, ${3:0.1})))\nlayout.add_widget(Button(text='${4:Button}', pos_hint={'center_x': 0.5, 'center_y': 0.5}, size_hint=(${5:0.3}, ${6:0.1})))",
			detail: "FloatLayout with absolute positioning",
		},
		kivygrid: {
			template: "from kivy.uix.gridlayout import GridLayout\n\nlayout = GridLayout(cols=${1:2}, rows=${2:3}, spacing=${3:10}, padding=${4:10})\nlayout.add_widget(${5:widget})",
			detail: "Kivy GridLayout",
		},
		kivyscroll: {
			template: "from kivy.uix.scrollview import ScrollView\nfrom kivy.uix.gridlayout import GridLayout\n\n${1:scroll} = ScrollView(size_hint=(1, 1))\ncontent = GridLayout(cols=1, spacing=5, size_hint_y=None)\ncontent.bind(minimum_height=content.setter('height'))\n${1:scroll}.add_widget(content)",
			detail: "Kivy ScrollView with GridLayout",
		},
		kivytabs: {
			template: "from kivy.uix.tabbedpanel import TabbedPanel, TabbedPanelItem\n\n${1:tp} = TabbedPanel(do_default_tab=False)\n${2:tab1} = TabbedPanelItem(text='${3:Tab 1}')\n${4:tab2} = TabbedPanelItem(text='${5:Tab 2}')\n${1:tp}.add_widget(${2:tab1})\n${1:tp}.add_widget(${4:tab2})",
			detail: "Kivy TabbedPanel",
		},
		kivyclock: {
			template: "from kivy.clock import Clock\n\ndef ${1:update}(self, dt):\n\t${2:pass}\n\nClock.schedule_interval(self.${1:update}, ${3:1.0 / 60})",
			detail: "Kivy Clock.schedule_interval",
		},
		kivyprops: {
			template: "from kivy.properties import StringProperty, NumericProperty, BooleanProperty\n\nclass ${1:MyWidget}(Widget):\n\t${2:title} = StringProperty('${3:Hello}')\n\t${4:count} = NumericProperty(${5:0})\n\t${6:active} = BooleanProperty(${7:False})",
			detail: "Kivy properties",
		},
		kivykv: {
			template: "from kivy.lang import Builder\n\nkv_string = '''\n${1:BoxLayout}:\n\torientation: '${2:vertical}'\n\tLabel:\n\t\ttext: '${3:Hello, Kivy!}'\n\tButton:\n\t\ttext: '${4:Click Me}'\n\t\ton_press: app.${5:on_button_press}()\n'''\n\nBuilder.load_string(kv_string)",
			detail: "Kivy KV language string",
		},
		kivyanim: {
			template: "from kivy.animation import Animation\n\nanim = Animation(${1:x}=${2:100}, ${3:y}=${4:200}, duration=${5:0.5})\nanim += Animation(${6:opacity}=${7:0}, duration=${8:0.3})\nanim.start(${9:widget})",
			detail: "Kivy Animation",
		},
		kivyfilechooser: {
			template: "from kivy.uix.filechooser import FileChooserListView\nfrom kivy.uix.popup import Popup\nfrom kivy.uix.boxlayout import BoxLayout\nfrom kivy.uix.button import Button\n\ncontent = BoxLayout(orientation='vertical')\nchooser = FileChooserListView(path='${1:/}')\nbtn = Button(text='Select', size_hint_y=None, height=40)\nbtn.bind(on_press=lambda x: self.${2:on_file_selected}(chooser.selection))\ncontent.add_widget(chooser)\ncontent.add_widget(btn)\npopup = Popup(title='${3:Select File}', content=content, size_hint=(0.9, 0.9))\npopup.open()",
			detail: "Kivy FileChooser popup",
		},
	},
};

/**
 * Get framework-specific snippet completions
 */
export function getFrameworkSnippetCompletions(context: CompletionContext, framework: string): Completion[] {
	const completions: Completion[] = [];
	const word = context.matchBefore(/\w*/);

	if (!word || word.from === word.to) {
		return completions;
	}

	const prefix = word.text.toLowerCase();
	const frameworkSnippets = FRAMEWORK_SNIPPETS[framework];
	if (!frameworkSnippets) return completions;

	for (const [label, { template, detail }] of Object.entries(frameworkSnippets)) {
		if (label.startsWith(prefix)) {
			completions.push(
				snippetCompletion(template, {
					label,
					detail: `${detail} (${framework})`,
					type: "keyword",
					boost: 3, // Higher priority than generic snippets
				})
			);
		}
	}

	return completions;
}

/**
 * Extract imported modules from code
 */
export function extractImports(code: string): string[] {
	const imports: string[] = [];
	const lines = code.split("\n");

	for (const line of lines) {
		// Match: import module or from module import ...
		const importMatch = line.match(/^\s*import\s+(\w+(?:\.\w+)*)/);
		const fromMatch = line.match(/^\s*from\s+(\w+(?:\.\w+)*)\s+import/);

		if (importMatch) {
			imports.push(importMatch[1]);
		} else if (fromMatch) {
			imports.push(fromMatch[1]);
		}
	}

	return imports;
}

/**
 * Get completions based on imported modules
 */
export function getStdlibCompletions(imports: string[]): Completion[] {
	const completions: Completion[] = [];

	for (const importName of imports) {
		const stdlibItems = STDLIB_COMPLETIONS[importName];
		if (stdlibItems) {
			for (const item of stdlibItems) {
				completions.push({
					label: item,
					type: "class",
					detail: `from ${importName}`,
					boost: 1,
				});
			}
		}
	}

	return completions;
}

/**
 * Get snippet completions
 */
export function getSnippetCompletions(context: CompletionContext): Completion[] {
	const completions: Completion[] = [];
	const word = context.matchBefore(/\w*/);

	if (!word || word.from === word.to) {
		return completions;
	}

	const prefix = word.text.toLowerCase();

	for (const [label, { template, detail }] of Object.entries(PYTHON_SNIPPETS)) {
		if (label.startsWith(prefix)) {
			completions.push(
				snippetCompletion(template, {
					label,
					detail,
					type: "keyword",
					boost: 2, // Prioritize snippets
				})
			);
		}
	}

	return completions;
}

/**
 * Get built-in completions
 */
export function getBuiltinCompletions(prefix: string): Completion[] {
	const completions: Completion[] = [];

	for (const builtin of PYTHON_BUILTINS) {
		if (builtin.startsWith(prefix)) {
			completions.push({
				label: builtin,
				type: "function",
				detail: "built-in",
				boost: 0,
			});
		}
	}

	return completions;
}
