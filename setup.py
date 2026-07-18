# setup.py - Public Showcase Interface
from setuptools import setup
from pybind11.setup_helpers import Pybind11Extension, build_ext

ext_modules = [
    Pybind11Extension(
        "microgrid_core",
        ["microgrid_core.cpp"],
    ),
]

setup(
    name="microgrid_core",
    ext_modules=ext_modules,
    cmdclass={"build_ext": build_ext},
)
