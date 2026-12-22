from django.contrib.gis import admin
from django.contrib.gis.forms.widgets import OSMWidget
from location.models import Location


class USGSTopoWidget(OSMWidget):
    template_name = 'gis/openlayers-usgs.html'


@admin.register(Location)
class LocationAdmin(admin.GISModelAdmin):
    # Comment out gis_widget if you want to fall back to the default OpenStreetMap widget
    # instead of using the USGS Topo widget
    gis_widget = USGSTopoWidget
    gis_widget_kwargs = {
        'attrs': {
            'default_lon': -116.087802,
            'default_lat': 45.25,
            'default_zoom': 5,
        }
    }
    list_display = ('id', 'name', 'description', 'geometry')

