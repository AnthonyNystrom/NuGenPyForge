/**
 * Dependency Detection System
 * Detects missing Python packages and suggests installation commands
 */

export interface MissingDependency {
	moduleName: string;
	packageName: string;
	framework?: string;
	installCommand: string;
	condaCommand?: string;
	pipCommand: string;
}

/**
 * Parse Python error output to detect missing modules
 */
export function detectMissingDependencies(errorOutput: string): MissingDependency[] {
	const dependencies: MissingDependency[] = [];

	// Pattern: ModuleNotFoundError: No module named 'module_name'
	const moduleNotFoundRegex = /ModuleNotFoundError:\s*No module named\s+['"]([^'"]+)['"]/g;

	let match;
	while ((match = moduleNotFoundRegex.exec(errorOutput)) !== null) {
		const moduleName = match[1];
		dependencies.push(createDependencyInfo(moduleName));
	}

	// NOTE: We do NOT match `ImportError: cannot import name X from Y` here.
	// That error means the module Y EXISTS but doesn't have the symbol X —
	// usually a circular import or wrong class name, NOT a missing package.

	// Pattern: ImportError: No module named X (legacy Python 2 style, still seen)
	const legacyImportRegex = /ImportError:\s*No module named\s+['"]?([\w.]+)['"]?/g;
	while ((match = legacyImportRegex.exec(errorOutput)) !== null) {
		const moduleName = match[1];
		if (!dependencies.find((d) => d.moduleName === moduleName)) {
			dependencies.push(createDependencyInfo(moduleName));
		}
	}

	return dependencies;
}

/**
 * Create dependency installation info for a module
 */
function createDependencyInfo(moduleName: string): MissingDependency {
	// Map import names to package names (sometimes they differ)
	const packageMapping: Record<string, string> = {
		'PIL': 'Pillow',
		'cv2': 'opencv-python',
		'sklearn': 'scikit-learn',
		'PyQt5': 'PyQt5',
		'PyQt6': 'PyQt6',
		'customtkinter': 'customtkinter',
		'numpy': 'numpy',
		'pandas': 'pandas',
		'matplotlib': 'matplotlib',
		'requests': 'requests',
	};

	const packageName = packageMapping[moduleName] || moduleName;

	// Framework-specific packages
	const frameworkPackages: Record<string, string> = {
		'PyQt5': 'pyqt',
		'PyQt6': 'pyqt',
		'customtkinter': 'customtkinter',
	};

	const framework = frameworkPackages[moduleName];

	// Generate install commands
	const pipCommand = `pip install ${packageName}`;
	const condaCommand = `conda install -c conda-forge ${packageName}`;

	return {
		moduleName,
		packageName,
		framework,
		installCommand: pipCommand,
		condaCommand,
		pipCommand,
	};
}

/**
 * Get framework-specific dependency info
 */
export function getFrameworkDependencies(framework: string): MissingDependency[] {
	const dependencies: MissingDependency[] = [];

	switch (framework) {
		case 'pyqt':
			dependencies.push(createDependencyInfo('PyQt5'));
			break;
		case 'customtkinter':
			dependencies.push(createDependencyInfo('customtkinter'));
			break;
		// tkinter is built-in, no dependencies
		case 'tkinter':
		default:
			break;
	}

	return dependencies;
}

/**
 * Check if error output contains dependency issues
 */
export function hasDependencyError(errorOutput: string): boolean {
	// Only true module-not-found errors. "cannot import name X from Y" is NOT
	// a missing dependency — Y exists, it just doesn't export X.
	return (
		errorOutput.includes('ModuleNotFoundError') ||
		errorOutput.includes('No module named')
	);
}

/**
 * Generate a requirements.txt content for current project
 */
export function generateRequirementsTxt(framework: string): string {
	const deps = getFrameworkDependencies(framework);

	if (deps.length === 0) {
		return '# No additional dependencies required for tkinter\n';
	}

	let content = '# Python GUI Application Dependencies\n';
	content += '# Install with: pip install -r requirements.txt\n\n';

	for (const dep of deps) {
		content += `${dep.moduleName}\n`;
	}

	return content;
}
