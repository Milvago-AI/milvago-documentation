# Flyby screenshots

These scripts install a fresh Milvago Flyby probe, drive it with Playwright and save the
screenshots of the documentation in the four languages (`static/img/flyby/<locale>/`).
All names, addresses and traffic are fictional. The Docker network has no way out and nothing
is published on the host.

```bash
docker build -t flyby-docs-lab .
npm install --prefix <modules> playwright@1.58.2      # outside the repository
export FLYBY_IMAGE=<image> PLAYWRIGHT_MODULES=<modules> LAB_WORK=<scratch directory>
./lab.sh start            # empty volume, same options as the installation page
./lab.sh shots setup      # first-start assistant, including the refused values
./lab.sh shots dns        # downloads the DNS files
./lab.sh traffic          # BIND, Unbound, dnsmasq, two exporters, an office
./lab.sh shots screens    # every page and the reports; wait a day for a fuller chart
./lab.sh shots purge      # last: deletes the collected data
./lab.sh stop             # removes the containers, the network and the volume
```

The administrator password is random and stays in `LAB_WORK`. Look at every new image before
you commit it.
