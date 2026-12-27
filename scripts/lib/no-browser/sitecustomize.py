"""Python loads this at startup (see withoutBrowser in runtimeRunner.ts).

Tests run handlers that open web pages; here those calls do nothing.
"""
import webbrowser


def _ignore(url, *args, **kwargs):
    return True


webbrowser.open = webbrowser.open_new = webbrowser.open_new_tab = _ignore
